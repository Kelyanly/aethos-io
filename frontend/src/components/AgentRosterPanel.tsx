import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { getRoleAccent } from '../lib/roleAccent'
import type { AgentState } from '../types/simulation'
import { Badge } from '../ui/Badge'
import { GlassPanel } from '../ui/GlassPanel'
import { PanelHeader } from '../ui/PanelHeader'

interface AgentRosterPanelProps {
  agents: AgentState[]
  selectedAgentId: string | null
  onSelectAgent: (agentId: string) => void
}

function workloadTone(taskCount: number): 'success' | 'accent' | 'warning' {
  if (taskCount <= 1) return 'success'
  if (taskCount <= 3) return 'accent'
  return 'warning'
}

export function AgentRosterPanel({
  agents,
  selectedAgentId,
  onSelectAgent,
}: AgentRosterPanelProps) {
  const { t } = useTranslation()

  const groupedAgents = useMemo(() => {
    const groups = new Map<string, AgentState[]>()
    for (const agent of agents) {
      const roleGroup = groups.get(agent.role) ?? []
      roleGroup.push(agent)
      groups.set(agent.role, roleGroup)
    }
    return [...groups.entries()].sort((left, right) => left[0].localeCompare(right[0]))
  }, [agents])

  return (
    <GlassPanel className="space-y-4">
      <PanelHeader
        title={t('agent_roster_title')}
        description={t('agent_roster_intro')}
        status={<Badge tone="accent">{agents.length}</Badge>}
      />

      <div className="max-h-[28rem] space-y-4 overflow-y-auto pr-1">
        {groupedAgents.map(([role, members]) => (
          <section key={role} className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge style={getRoleAccent(role)}>{role}</Badge>
              <span className="text-xs text-slate-500">{members.length}</span>
            </div>

            <div className="space-y-2">
              {members.map((agent) => {
                const queueSize = agent.task_queue?.length ?? 0
                return (
                  <button
                    key={agent.id}
                    type="button"
                    className={`w-full rounded-xl border px-3 py-3 text-left transition ${
                      selectedAgentId === agent.id
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-slate-200 bg-white/75 hover:bg-slate-50'
                    }`}
                    onClick={() => onSelectAgent(agent.id)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900">{agent.name}</p>
                        <p className="truncate text-xs text-slate-500">
                          {agent.attention_target || agent.current_task}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <Badge tone={workloadTone(queueSize)}>
                          {t('agent_roster_queue_count', { count: queueSize })}
                        </Badge>
                        <div className="h-1.5 w-16 rounded-full bg-slate-200">
                          <div
                            className="h-1.5 rounded-full bg-[var(--color-accent)]"
                            style={{ width: `${Math.max(8, agent.energy)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </GlassPanel>
  )
}
