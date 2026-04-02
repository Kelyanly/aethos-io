import type { LanguageCode, SimulationState } from '../types/simulation'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000'

async function parseResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const fallback = `Request failed with status ${response.status}`
    try {
      const payload = (await response.json()) as { detail?: string }
      throw new Error(payload.detail ?? fallback)
    } catch {
      throw new Error(fallback)
    }
  }
  return (await response.json()) as T
}

export async function fetchSimulationState(language: LanguageCode): Promise<SimulationState> {
  const response = await fetch(`${API_BASE_URL}/api/simulation/state?language=${language}`)
  return parseResponse<SimulationState>(response)
}

export async function tickSimulation(
  minutes: number,
  language: LanguageCode,
): Promise<SimulationState> {
  const response = await fetch(`${API_BASE_URL}/api/simulation/tick`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ minutes, language }),
  })
  const payload = await parseResponse<{ state: SimulationState }>(response)
  return payload.state
}

export async function setSimulationTime(
  hour: number,
  minute: number,
  language: LanguageCode,
): Promise<SimulationState> {
  const response = await fetch(`${API_BASE_URL}/api/simulation/time`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ hour, minute, language }),
  })
  const payload = await parseResponse<{ state: SimulationState }>(response)
  return payload.state
}

export async function triggerRandomEvent(language: LanguageCode): Promise<SimulationState> {
  const response = await fetch(`${API_BASE_URL}/api/simulation/events?language=${language}`, {
    method: 'POST',
  })
  const payload = await parseResponse<{ state: SimulationState }>(response)
  return payload.state
}

export async function talkToAgent(
  agentId: string,
  message: string,
  language: LanguageCode,
): Promise<SimulationState> {
  const response = await fetch(`${API_BASE_URL}/api/agents/${agentId}/talk`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, language }),
  })
  const payload = await parseResponse<{ state: SimulationState }>(response)
  return payload.state
}

export async function hireAgent(
  name: string,
  role: string,
): Promise<SimulationState> {
  const response = await fetch(`${API_BASE_URL}/api/agents/hire`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, role }),
  })
  const payload = await parseResponse<{ state: SimulationState }>(response)
  return payload.state
}

export async function removeAgent(agentId: string): Promise<SimulationState> {
  const response = await fetch(`${API_BASE_URL}/api/agents/${agentId}`, {
    method: 'DELETE',
  })
  const payload = await parseResponse<{ state: SimulationState }>(response)
  return payload.state
}

export async function askTeamQuestion(
  question: string,
  language: LanguageCode,
): Promise<SimulationState> {
  const response = await fetch(`${API_BASE_URL}/api/interactions/team-question`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, language }),
  })
  const payload = await parseResponse<{ state: SimulationState }>(response)
  return payload.state
}

export async function injectIdea(idea: string, language: LanguageCode): Promise<SimulationState> {
  const response = await fetch(`${API_BASE_URL}/api/interactions/ideas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idea, language }),
  })
  const payload = await parseResponse<{ state: SimulationState }>(response)
  return payload.state
}

export async function startMeeting(topic: string, language: LanguageCode): Promise<SimulationState> {
  const response = await fetch(`${API_BASE_URL}/api/interactions/meeting`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic, language }),
  })
  const payload = await parseResponse<{ state: SimulationState }>(response)
  return payload.state
}

export async function startCoffeeChat(language: LanguageCode): Promise<SimulationState> {
  const response = await fetch(`${API_BASE_URL}/api/interactions/coffee-chat?language=${language}`, {
    method: 'POST',
  })
  const payload = await parseResponse<{ state: SimulationState }>(response)
  return payload.state
}

export async function improveProject(
  brief: string,
  language: LanguageCode,
): Promise<SimulationState> {
  const response = await fetch(`${API_BASE_URL}/api/interactions/improve-project`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ brief, language }),
  })
  const payload = await parseResponse<{ state: SimulationState }>(response)
  return payload.state
}

export async function launchMission(goal: string, language: LanguageCode): Promise<SimulationState> {
  const response = await fetch(`${API_BASE_URL}/api/organization/mission`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ goal, language }),
  })
  const payload = await parseResponse<{ state: SimulationState }>(response)
  return payload.state
}

export async function fetchStoryShareText(language: LanguageCode): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/api/story/share?language=${language}`)
  const payload = await parseResponse<{ text: string }>(response)
  return payload.text
}
