import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import type { AgentState } from '../types/simulation'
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

  return (
    <GlassPanel title={t('panel_agents_title')} className="space-y-4">
      <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
        {agents.map((agent) => (
          <button
            key={agent.id}
            className={`w-full rounded-xl border px-3 py-2 text-left transition ${
              selectedAgentId === agent.id
                ? 'border-emerald-500 bg-emerald-50'
                : 'border-slate-200 bg-white/75 hover:bg-emerald-50/50'
            }`}
            onClick={() => onSelect(agent.id)}
          >
            <p className="text-sm font-semibold text-slate-800">{agent.name}</p>
            <p className="text-xs text-slate-500">
              {agent.role} · {agent.mood}
            </p>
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
