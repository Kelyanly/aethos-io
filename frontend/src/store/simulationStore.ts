import { create } from 'zustand'

import {
  askTeamQuestion,
  fetchSimulationState,
  hireAgent,
  improveProject,
  injectIdea,
  removeAgent,
  setSimulationTime,
  startCoffeeChat,
  startMeeting,
  talkToAgent,
  tickSimulation,
  triggerRandomEvent,
} from '../lib/api'
import type { LanguageCode, SimulationState } from '../types/simulation'

type InteractionMode = 'spectator' | 'director'

interface SimulationStore {
  language: LanguageCode
  simulation: SimulationState | null
  selectedAgentId: string | null
  isLoading: boolean
  isAutoPlay: boolean
  simulationSpeed: 1 | 2 | 4
  mode: InteractionMode
  error: string | null
  hydrate: () => Promise<void>
  setLanguage: (language: LanguageCode) => Promise<void>
  selectAgent: (agentId: string | null) => void
  tick: (minutes?: number) => Promise<void>
  setTimeFromSlider: (value: number) => Promise<void>
  triggerEvent: () => Promise<void>
  talk: (message: string) => Promise<void>
  talkToAtlas: (message: string) => Promise<void>
  askTeam: (question: string) => Promise<void>
  injectIdeaToOffice: (idea: string) => Promise<void>
  launchMeeting: (topic: string) => Promise<void>
  launchCoffeeChat: () => Promise<void>
  improveCurrentProject: (brief: string) => Promise<void>
  hire: (name: string, role: string) => Promise<void>
  removeSelected: () => Promise<void>
  setAutoPlay: (enabled: boolean) => void
  setSimulationSpeed: (speed: 1 | 2 | 4) => void
  setMode: (mode: InteractionMode) => void
}

const OFFICE_START_MINUTE = 8 * 60
const OFFICE_END_MINUTE = 18 * 60

function getBrusselsClock() {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Europe/Brussels',
  })
  const parts = formatter.formatToParts(new Date())
  const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? '8')
  const minute = Number(parts.find((part) => part.type === 'minute')?.value ?? '0')
  return {
    hour: Number.isNaN(hour) ? 8 : hour,
    minute: Number.isNaN(minute) ? 0 : minute,
  }
}

function alignSelection(
  previousSelection: string | null,
  simulation: SimulationState,
): string | null {
  return simulation.agents.find((agent) => agent.id === previousSelection)?.id ?? simulation.agents[0]?.id ?? null
}

export const useSimulationStore = create<SimulationStore>((set, get) => ({
  language: 'en',
  simulation: null,
  selectedAgentId: null,
  isLoading: false,
  isAutoPlay: true,
  simulationSpeed: 1,
  mode: 'director',
  error: null,

  hydrate: async () => {
    set({ isLoading: true, error: null })
    try {
      const language = get().language
      const brusselsClock = getBrusselsClock()
      const simulation = await setSimulationTime(
        brusselsClock.hour,
        brusselsClock.minute,
        language,
      )
      set({
        simulation,
        selectedAgentId: alignSelection(get().selectedAgentId, simulation),
        isLoading: false,
      })
    } catch (error) {
      set({ isLoading: false, error: (error as Error).message })
    }
  },

  setLanguage: async (language) => {
    set({ language, isLoading: true, error: null })
    try {
      const simulation = await fetchSimulationState(language)
      set({
        simulation,
        selectedAgentId: alignSelection(get().selectedAgentId, simulation),
        isLoading: false,
      })
    } catch (error) {
      set({ isLoading: false, error: (error as Error).message })
    }
  },

  selectAgent: (agentId) => set({ selectedAgentId: agentId }),

  tick: async (minutes = 10) => {
    try {
      const simulation = await tickSimulation(minutes, get().language)
      set({
        simulation,
        selectedAgentId: alignSelection(get().selectedAgentId, simulation),
        error: null,
      })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  setTimeFromSlider: async (value) => {
    const clamped = Math.min(1, Math.max(0, value))
    const minute = Math.round(
      OFFICE_START_MINUTE + (OFFICE_END_MINUTE - OFFICE_START_MINUTE) * clamped,
    )
    try {
      const simulation = await setSimulationTime(
        Math.floor(minute / 60),
        minute % 60,
        get().language,
      )
      set({
        simulation,
        selectedAgentId: alignSelection(get().selectedAgentId, simulation),
        error: null,
      })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  triggerEvent: async () => {
    try {
      const simulation = await triggerRandomEvent(get().language)
      set({ simulation, error: null })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  talk: async (message) => {
    const selectedAgentId = get().selectedAgentId
    if (!selectedAgentId) return
    try {
      const simulation = await talkToAgent(selectedAgentId, message, get().language)
      set({ simulation, error: null })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  talkToAtlas: async (message) => {
    const normalized = message.trim()
    if (!normalized) return
    try {
      const simulation = await talkToAgent('atlas', normalized, get().language)
      set({
        simulation,
        selectedAgentId: alignSelection(get().selectedAgentId, simulation),
        error: null,
      })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  askTeam: async (question) => {
    try {
      const language = get().language
      const normalized =
        question.trim() ||
        (language === 'fr'
          ? 'Que devrait construire Aethos_io ensuite ?'
          : 'What should Aethos_io build next?')
      const simulation = await askTeamQuestion(normalized, language)
      set({ simulation, error: null })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  injectIdeaToOffice: async (idea) => {
    try {
      const language = get().language
      const normalized =
        idea.trim() ||
        (language === 'fr'
          ? "Créer un assistant de recherche IA pour l'équipe"
          : 'Build an AI research assistant for the team')
      const simulation = await injectIdea(normalized, language)
      set({ simulation, error: null })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  launchMeeting: async (topic) => {
    try {
      const language = get().language
      const normalized = topic.trim() || (language === 'fr' ? 'Roadmap produit' : 'Product roadmap')
      const simulation = await startMeeting(normalized, language)
      set({ simulation, error: null })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  launchCoffeeChat: async () => {
    try {
      const simulation = await startCoffeeChat(get().language)
      set({ simulation, error: null })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  improveCurrentProject: async (brief) => {
    try {
      const language = get().language
      const normalized =
        brief.trim() ||
        (language === 'fr'
          ? 'Rendre le produit plus clair et utile pour les utilisateurs.'
          : 'Make the product clearer and more useful for users.')
      const simulation = await improveProject(normalized, language)
      set({ simulation, error: null })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  hire: async (name, role) => {
    try {
      const beforeIds = new Set(get().simulation?.agents.map((agent) => agent.id) ?? [])
      const simulation = await hireAgent(name, role)
      const newlyHired = simulation.agents.find((agent) => !beforeIds.has(agent.id))
      set({
        simulation,
        selectedAgentId: newlyHired?.id ?? alignSelection(get().selectedAgentId, simulation),
        error: null,
      })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  removeSelected: async () => {
    const selectedAgentId = get().selectedAgentId
    if (!selectedAgentId) return
    try {
      const simulation = await removeAgent(selectedAgentId)
      set({
        simulation,
        selectedAgentId: simulation.agents[0]?.id ?? null,
        error: null,
      })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  setAutoPlay: (enabled) => set({ isAutoPlay: enabled }),
  setSimulationSpeed: (speed) => set({ simulationSpeed: speed }),
  setMode: (mode) =>
    set({
      mode,
      isAutoPlay: mode === 'spectator' ? true : get().isAutoPlay,
    }),
}))
