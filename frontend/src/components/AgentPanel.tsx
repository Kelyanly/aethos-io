import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { getRoleAccent } from '../lib/roleAccent'
import type { AgentState } from '../types/simulation'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { GlassPanel } from '../ui/GlassPanel'

interface AgentPanelProps {
  agents: AgentState[]
  selectedAgentId: string | null
  onSelect: (agentId: string) => void
  onHire: (name: string, role: string) => Promise<void>
  onRemoveSelected: () => Promise<void>
  onTriggerEvent: () => Promise<void>
}

const HIRE_ROLE_OPTIONS = [
  { value: 'Security Engineer', key: 'hire_role_security' },
  { value: 'AI Researcher', key: 'hire_role_researcher' },
  { value: 'Business Analyst', key: 'hire_role_analyst' },
  { value: 'QA Engineer', key: 'hire_role_qa' },
]

function getEnergyState(energy: number): { labelKey: string; className: string } {
  if (energy >= 75) return { labelKey: 'agent_panel_high_energy', className: 'border-emerald-200 bg-emerald-50 text-emerald-800' }
  if (energy >= 45) return { labelKey: 'agent_panel_steady_energy', className: 'border-amber-200 bg-amber-50 text-amber-800' }
  return { labelKey: 'agent_panel_low_energy', className: 'border-rose-200 bg-rose-50 text-rose-700' }
}

function getTaskState(agent: AgentState): { labelKey: string; count?: number; className: string } {
  if (agent.task_queue?.length) {
    return {
      labelKey: 'agent_panel_task_state_queued',
      count: agent.task_queue.length,
      className: 'border-slate-200 bg-slate-100 text-slate-700',
    }
  }
  if (agent.attention_target) {
    return { labelKey: 'agent_panel_task_state_focused', className: 'border-cyan-200 bg-cyan-50 text-cyan-800' }
  }
  return { labelKey: 'agent_panel_task_state_open', className: 'border-slate-200 bg-white text-slate-600' }
}

function getIntentText(agent: AgentState, fallback: string): string {
  const intentParts = [agent.current_task, agent.attention_target, agent.project_focus].filter(
    (value): value is string => Boolean(value && value.trim()),
  )
  return intentParts[0] ?? fallback
}

function getMemorySnippet(agent: AgentState, fallback: string): string {
  const snippet = agent.memory[0]?.trim()
  if (snippet) return snippet
  return fallback
}

export function AgentPanel({
  agents,
  selectedAgentId,
  onSelect,
  onHire,
  onRemoveSelected,
  onTriggerEvent,
}: AgentPanelProps) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [role, setRole] = useState(HIRE_ROLE_OPTIONS[0].value)

  async function hire(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || !role.trim()) return
    await onHire(name.trim(), role.trim())
    setName('')
    setRole(HIRE_ROLE_OPTIONS[0].value)
  }

  const moodClassName =
    'border-emerald-200 bg-emerald-50 text-emerald-700'

  return (
    <GlassPanel title={t('panel_agents_title')} className="space-y-4">
      <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
        {agents.map((agent) => (
          <button
            type="button"
            key={agent.id}
            className={`w-full rounded-xl border px-3 py-3 text-left transition ${
              selectedAgentId === agent.id
                ? 'border-emerald-500 bg-emerald-50'
                : 'border-slate-200 bg-white/75 hover:bg-emerald-50/50'
            }`}
            onClick={() => onSelect(agent.id)}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-800">{agent.name}</p>
                <div className="mt-1">
                  <Badge style={getRoleAccent(agent.role)}>{agent.role}</Badge>
                </div>
              </div>
              <div className="flex flex-wrap justify-end gap-1.5">
                <span
                  className={`rounded-full border px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${getEnergyState(agent.energy).className}`}
                >
                  {t(getEnergyState(agent.energy).labelKey)}
                </span>
                <span
                  className={`rounded-full border px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                    agent.mood === 'concerned'
                      ? 'border-rose-200 bg-rose-50 text-rose-700'
                      : agent.mood === 'excited'
                        ? 'border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700'
                        : moodClassName
                  }`}
                >
                  {agent.mood}
                </span>
              </div>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-white/80 px-2.5 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">{t('agent_panel_intent')}</p>
                <p className="mt-1 max-h-10 overflow-hidden text-xs text-slate-700">{getIntentText(agent, t('agent_panel_no_intent'))}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white/80 px-2.5 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">{t('agent_panel_task_state')}</p>
                <p
                  className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${getTaskState(agent).className}`}
                >
                  {t(getTaskState(agent).labelKey, { count: getTaskState(agent).count })}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white/80 px-2.5 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">{t('label_energy')}</p>
                <p className="mt-1 text-xs text-slate-700">{agent.energy}/100</p>
              </div>
            </div>

            <div className="mt-3 rounded-lg border border-slate-200 bg-white/70 px-2.5 py-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">{t('agent_panel_recent_memory')}</p>
              <p className="mt-1 text-xs leading-5 text-slate-600">{getMemorySnippet(agent, t('agent_panel_no_memory'))}</p>
            </div>
          </button>
        ))}
      </div>

      <form onSubmit={hire} className="space-y-2 border-t border-slate-200 pt-3">
        <input
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={t('actions_recruit_prompt_name')}
        />
        <select
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          value={role}
          onChange={(event) => setRole(event.target.value)}
          aria-label={t('actions_recruit_prompt_role')}
        >
          {HIRE_ROLE_OPTIONS.map((roleOption) => (
            <option key={roleOption.value} value={roleOption.value}>
              {t(roleOption.key)}
            </option>
          ))}
        </select>
        <div className="flex flex-wrap gap-2">
          <Button type="submit">{t('actions_hire')}</Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              void onRemoveSelected()
            }}
          >
            {t('actions_remove')}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              void onTriggerEvent()
            }}
          >
            {t('actions_trigger_event')}
          </Button>
        </div>
      </form>
    </GlassPanel>
  )
}
