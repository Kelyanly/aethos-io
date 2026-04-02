export type LanguageCode = 'en' | 'fr'

export interface AgentRelationship {
  target_id: string
  affinity: number
}

export interface AgentState {
  id: string
  name: string
  role: string
  personality: string[]
  personality_vector?: Record<string, number>
  skills: string[]
  goals: string[]
  mood: string
  energy: number
  location: string
  home_zone?: string
  state?: string
  current_task: string
  attention_target?: string
  attention_timer?: number
  attention_priority?: number
  needs?: Record<string, number>
  task_queue?: string[]
  project_focus?: string
  tile_x: number
  tile_y: number
  memory: string[]
  last_thought: string | null
  relationships: AgentRelationship[]
}

export interface OfficeEvent {
  id: string
  event_type: string
  title: string
  description: string
  impact: number
  mood_shift: number
  timestamp_iso: string
}

export interface ChatMessage {
  speaker_id: string
  speaker_name: string
  text: string
  bubble_text?: string | null
  timestamp_iso: string
  kind: 'agent' | 'user' | 'system'
}

export interface SpeechQueueItem {
  id: string
  speaker_id: string
  text: string
}

export interface Conversation {
  id: string
  topic: string
  participants: string[]
  phase: string
  timestamp_iso: string
  messages: ChatMessage[]
}

export interface TimelineItem {
  name: string
  hour: number
  minute: number
}

export interface ZoneItem {
  name: string
  tile_x: number
  tile_y: number
  description?: string
}

export interface IdeaItem {
  id: string
  idea: string
  source: string
  timestamp_iso: string
}

export interface RelationshipEdge {
  from: string
  to: string
  affinity: number
}

export interface StoryEntry {
  id: string
  day: number
  stage: string
  agent_id: string
  agent_name: string
  summary_en: string
  summary_fr: string
  timestamp_iso: string
}

export interface LabProjectHistoryEntry {
  id: string
  day: number
  stage: string
  summary: string
  agent_id: string
  agent_name: string
}

export interface LabProject {
  id: string
  name: string
  status: string
  problem: string
  solution: string
  features: string[]
  roadmap: string[]
  history: LabProjectHistoryEntry[]
  created_day: number
  last_updated_day: number
}

export interface MissionTask {
  id: string
  title: string
  owner_agent_id: string
  owner_agent_name: string
  owner_role: string
  status: string
  depends_on: string[]
  rationale: string
  progress?: number
  review_status?: string
  output_summary?: string | null
}

export interface MissionPlan {
  mission_id: string
  goal: string
  language: LanguageCode
  director_summary: string
  planner_outline: string
  status?: string
  alignment_score?: number
  overall_confidence?: number
  approval_pending_count?: number
  next_actions?: string[]
  tasks: MissionTask[]
  created_iso: string
}

export interface OrganizationState {
  director_agent: string
  latest_mission: MissionPlan | null
}

export interface DebugInfo {
  agent_count: number
  event_count: number
  conversation_count: number
  memory_db_path: string
  ollama_model: string
  ollama_enabled: boolean
}

export interface SimulationState {
  company_name: string
  office_name: string
  day: number
  time: string
  phase: string
  timeline: TimelineItem[]
  projects: string[]
  current_project: string
  project_evolution: StoryEntry[]
  story_share_text: string
  idea_wall: IdeaItem[]
  relationships: RelationshipEdge[]
  lab_projects: LabProject[]
  organization?: OrganizationState
  agents: AgentState[]
  events: OfficeEvent[]
  conversations: Conversation[]
  daily_report: string
  debug: DebugInfo
  zones: ZoneItem[]
  meeting_topics: string[]
}
