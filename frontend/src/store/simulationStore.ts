import { create } from 'zustand'

import {
  askTeamQuestion,
  fetchSimulationState,
  hireAgent,
  improveProject,
  injectIdea,
  launchMission,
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
  launchMissionPlan: (goal: string) => Promise<void>
  hire: (name: string, role: string) => Promise<void>
  removeSelected: () => Promise<void>
  setAutoPlay: (enabled: boolean) => void
  setSimulationSpeed: (speed: 1 | 2 | 4) => void
  setMode: (mode: InteractionMode) => void
}

const OFFICE_START_MINUTE = 8 * 60
const OFFICE_END_MINUTE = 18 * 60
const UI_STORAGE_KEY = 'aethos.office.ui.v1'
const SIMULATION_STORAGE_KEY = 'aethos.office.state.v1'

interface PersistedUiState {
  language: LanguageCode
  selectedAgentId: string | null
  isAutoPlay: boolean
  simulationSpeed: 1 | 2 | 4
  mode: InteractionMode
}

interface PersistedSimulationSnapshot {
  simulation: SimulationState
  savedAtIso: string
}

const DEFAULT_UI_STATE: PersistedUiState = {
  language: 'en',
  selectedAgentId: null,
  isAutoPlay: true,
  simulationSpeed: 1,
  mode: 'director',
}

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

function readStoredJson<T>(key: string): T | null {
  if (!canUseStorage()) return null
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function writeStoredJson(key: string, value: unknown): void {
  if (!canUseStorage()) return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage write errors so simulation keeps running.
  }
}

function normalizeSimulationSpeed(value: unknown): 1 | 2 | 4 {
  return value === 2 || value === 4 ? value : 1
}

function normalizeMode(value: unknown): InteractionMode {
  return value === 'spectator' || value === 'director' ? value : 'director'
}

function normalizeLanguage(value: unknown): LanguageCode {
  return value === 'fr' ? 'fr' : 'en'
}

function loadPersistedUiState(): PersistedUiState {
  const stored = readStoredJson<Partial<PersistedUiState>>(UI_STORAGE_KEY)
  if (!stored) return DEFAULT_UI_STATE
  return {
    language: normalizeLanguage(stored.language),
    selectedAgentId: typeof stored.selectedAgentId === 'string' ? stored.selectedAgentId : null,
    isAutoPlay: stored.isAutoPlay ?? DEFAULT_UI_STATE.isAutoPlay,
    simulationSpeed: normalizeSimulationSpeed(stored.simulationSpeed),
    mode: normalizeMode(stored.mode),
  }
}

function loadPersistedSimulation(): SimulationState | null {
  const stored = readStoredJson<PersistedSimulationSnapshot>(SIMULATION_STORAGE_KEY)
  if (!stored?.simulation) return null
  return stored.simulation
}

function persistSimulation(simulation: SimulationState): void {
  writeStoredJson(SIMULATION_STORAGE_KEY, {
    simulation,
    savedAtIso: new Date().toISOString(),
  } satisfies PersistedSimulationSnapshot)
}

function persistUiState(state: PersistedUiState): void {
  writeStoredJson(UI_STORAGE_KEY, state)
}

function alignSelection(
  previousSelection: string | null,
  simulation: SimulationState,
): string | null {
  return simulation.agents.find((agent) => agent.id === previousSelection)?.id ?? simulation.agents[0]?.id ?? null
}

const persistedUiState = loadPersistedUiState()
const persistedSimulation = loadPersistedSimulation()

export const useSimulationStore = create<SimulationStore>((set, get) => ({
  language: persistedUiState.language,
  simulation: persistedSimulation,
  selectedAgentId: persistedSimulation
    ? alignSelection(persistedUiState.selectedAgentId, persistedSimulation)
    : persistedUiState.selectedAgentId,
  isLoading: false,
  isAutoPlay: persistedUiState.isAutoPlay,
  simulationSpeed: persistedUiState.simulationSpeed,
  mode: persistedUiState.mode,
  error: null,

  hydrate: async () => {
    set({ isLoading: true, error: null })
    const cachedSimulation = loadPersistedSimulation()
    if (cachedSimulation) {
      const cachedSelection = alignSelection(get().selectedAgentId, cachedSimulation)
      set({
        simulation: cachedSimulation,
        selectedAgentId: cachedSelection,
      })
      persistUiState({
        language: get().language,
        selectedAgentId: cachedSelection,
        isAutoPlay: get().isAutoPlay,
        simulationSpeed: get().simulationSpeed,
        mode: get().mode,
      })
    }
    try {
      const language = get().language
      const simulation = await fetchSimulationState(language)
      const selectedAgentId = alignSelection(get().selectedAgentId, simulation)
      persistSimulation(simulation)
      persistUiState({
        language,
        selectedAgentId,
        isAutoPlay: get().isAutoPlay,
        simulationSpeed: get().simulationSpeed,
        mode: get().mode,
      })
      set({
        simulation,
        selectedAgentId,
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
      const selectedAgentId = alignSelection(get().selectedAgentId, simulation)
      persistSimulation(simulation)
      persistUiState({
        language,
        selectedAgentId,
        isAutoPlay: get().isAutoPlay,
        simulationSpeed: get().simulationSpeed,
        mode: get().mode,
      })
      set({
        simulation,
        selectedAgentId,
        isLoading: false,
      })
    } catch (error) {
      set({ isLoading: false, error: (error as Error).message })
    }
  },

  selectAgent: (agentId) => {
    persistUiState({
      language: get().language,
      selectedAgentId: agentId,
      isAutoPlay: get().isAutoPlay,
      simulationSpeed: get().simulationSpeed,
      mode: get().mode,
    })
    set({ selectedAgentId: agentId })
  },

  tick: async (minutes = 10) => {
    try {
      const simulation = await tickSimulation(minutes, get().language)
      const selectedAgentId = alignSelection(get().selectedAgentId, simulation)
      persistSimulation(simulation)
      persistUiState({
        language: get().language,
        selectedAgentId,
        isAutoPlay: get().isAutoPlay,
        simulationSpeed: get().simulationSpeed,
        mode: get().mode,
      })
      set({
        simulation,
        selectedAgentId,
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
      const selectedAgentId = alignSelection(get().selectedAgentId, simulation)
      persistSimulation(simulation)
      persistUiState({
        language: get().language,
        selectedAgentId,
        isAutoPlay: get().isAutoPlay,
        simulationSpeed: get().simulationSpeed,
        mode: get().mode,
      })
      set({
        simulation,
        selectedAgentId,
        error: null,
      })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  triggerEvent: async () => {
    try {
      const simulation = await triggerRandomEvent(get().language)
      const selectedAgentId = alignSelection(get().selectedAgentId, simulation)
      persistSimulation(simulation)
      persistUiState({
        language: get().language,
        selectedAgentId,
        isAutoPlay: get().isAutoPlay,
        simulationSpeed: get().simulationSpeed,
        mode: get().mode,
      })
      set({ simulation, selectedAgentId, error: null })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  talk: async (message) => {
    const selectedAgentId = get().selectedAgentId
    if (!selectedAgentId) return
    try {
      const simulation = await talkToAgent(selectedAgentId, message, get().language)
      const resolvedSelection = alignSelection(selectedAgentId, simulation)
      persistSimulation(simulation)
      persistUiState({
        language: get().language,
        selectedAgentId: resolvedSelection,
        isAutoPlay: get().isAutoPlay,
        simulationSpeed: get().simulationSpeed,
        mode: get().mode,
      })
      set({ simulation, selectedAgentId: resolvedSelection, error: null })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  talkToAtlas: async (message) => {
    const normalized = message.trim()
    if (!normalized) return
    try {
      const simulation = await talkToAgent('atlas', normalized, get().language)
      const selectedAgentId = alignSelection(get().selectedAgentId, simulation)
      persistSimulation(simulation)
      persistUiState({
        language: get().language,
        selectedAgentId,
        isAutoPlay: get().isAutoPlay,
        simulationSpeed: get().simulationSpeed,
        mode: get().mode,
      })
      set({
        simulation,
        selectedAgentId,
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
      const selectedAgentId = alignSelection(get().selectedAgentId, simulation)
      persistSimulation(simulation)
      persistUiState({
        language,
        selectedAgentId,
        isAutoPlay: get().isAutoPlay,
        simulationSpeed: get().simulationSpeed,
        mode: get().mode,
      })
      set({ simulation, selectedAgentId, error: null })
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
      const selectedAgentId = alignSelection(get().selectedAgentId, simulation)
      persistSimulation(simulation)
      persistUiState({
        language,
        selectedAgentId,
        isAutoPlay: get().isAutoPlay,
        simulationSpeed: get().simulationSpeed,
        mode: get().mode,
      })
      set({ simulation, selectedAgentId, error: null })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  launchMeeting: async (topic) => {
    try {
      const language = get().language
      const normalized = topic.trim() || (language === 'fr' ? 'Roadmap produit' : 'Product roadmap')
      const simulation = await startMeeting(normalized, language)
      const selectedAgentId = alignSelection(get().selectedAgentId, simulation)
      persistSimulation(simulation)
      persistUiState({
        language,
        selectedAgentId,
        isAutoPlay: get().isAutoPlay,
        simulationSpeed: get().simulationSpeed,
        mode: get().mode,
      })
      set({ simulation, selectedAgentId, error: null })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  launchCoffeeChat: async () => {
    try {
      const simulation = await startCoffeeChat(get().language)
      const selectedAgentId = alignSelection(get().selectedAgentId, simulation)
      persistSimulation(simulation)
      persistUiState({
        language: get().language,
        selectedAgentId,
        isAutoPlay: get().isAutoPlay,
        simulationSpeed: get().simulationSpeed,
        mode: get().mode,
      })
      set({ simulation, selectedAgentId, error: null })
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
      const selectedAgentId = alignSelection(get().selectedAgentId, simulation)
      persistSimulation(simulation)
      persistUiState({
        language,
        selectedAgentId,
        isAutoPlay: get().isAutoPlay,
        simulationSpeed: get().simulationSpeed,
        mode: get().mode,
      })
      set({ simulation, selectedAgentId, error: null })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  launchMissionPlan: async (goal) => {
    try {
      const language = get().language
      const normalized =
        goal.trim() ||
        (language === 'fr'
          ? "Lancer une mission claire autour du projet en cours et aligner l'équipe."
          : 'Launch a clear mission around the current project and align the team.')
      const simulation = await launchMission(normalized, language)
      const selectedAgentId = alignSelection(get().selectedAgentId, simulation)
      persistSimulation(simulation)
      persistUiState({
        language,
        selectedAgentId,
        isAutoPlay: get().isAutoPlay,
        simulationSpeed: get().simulationSpeed,
        mode: get().mode,
      })
      set({ simulation, selectedAgentId, error: null })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  hire: async (name, role) => {
    try {
      const beforeIds = new Set(get().simulation?.agents.map((agent) => agent.id) ?? [])
      const simulation = await hireAgent(name, role)
      const newlyHired = simulation.agents.find((agent) => !beforeIds.has(agent.id))
      const selectedAgentId = newlyHired?.id ?? alignSelection(get().selectedAgentId, simulation)
      persistSimulation(simulation)
      persistUiState({
        language: get().language,
        selectedAgentId,
        isAutoPlay: get().isAutoPlay,
        simulationSpeed: get().simulationSpeed,
        mode: get().mode,
      })
      set({
        simulation,
        selectedAgentId,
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
      const nextSelectedAgentId = simulation.agents[0]?.id ?? null
      persistSimulation(simulation)
      persistUiState({
        language: get().language,
        selectedAgentId: nextSelectedAgentId,
        isAutoPlay: get().isAutoPlay,
        simulationSpeed: get().simulationSpeed,
        mode: get().mode,
      })
      set({
        simulation,
        selectedAgentId: nextSelectedAgentId,
        error: null,
      })
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },

  setAutoPlay: (enabled) => {
    persistUiState({
      language: get().language,
      selectedAgentId: get().selectedAgentId,
      isAutoPlay: enabled,
      simulationSpeed: get().simulationSpeed,
      mode: get().mode,
    })
    set({ isAutoPlay: enabled })
  },
  setSimulationSpeed: (speed) => {
    persistUiState({
      language: get().language,
      selectedAgentId: get().selectedAgentId,
      isAutoPlay: get().isAutoPlay,
      simulationSpeed: speed,
      mode: get().mode,
    })
    set({ simulationSpeed: speed })
  },
  setMode: (mode) => {
    const nextAutoPlay = mode === 'spectator' ? true : get().isAutoPlay
    persistUiState({
      language: get().language,
      selectedAgentId: get().selectedAgentId,
      isAutoPlay: nextAutoPlay,
      simulationSpeed: get().simulationSpeed,
      mode,
    })
    set({
      mode,
      isAutoPlay: nextAutoPlay,
    })
  },
}))
