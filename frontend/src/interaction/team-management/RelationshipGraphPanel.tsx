import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import type { AgentState, RelationshipEdge } from '../../types/simulation'
import { GlassPanel } from '../../ui/GlassPanel'

interface RelationshipGraphPanelProps {
  agents: AgentState[]
  edges: RelationshipEdge[]
}

export function RelationshipGraphPanel({ agents, edges }: RelationshipGraphPanelProps) {
  const { t } = useTranslation()

  const labelById = useMemo(
    () => Object.fromEntries(agents.map((agent) => [agent.id, agent.name])),
    [agents],
  )

  return (
    <GlassPanel title={t('relationships_title')}>
      <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
        {edges.length === 0 ? (
          <p className="text-sm text-slate-500">{t('relationships_empty')}</p>
        ) : (
          edges.slice(0, 14).map((edge, index) => (
            <div key={`${edge.from}-${edge.to}-${index}`} className="rounded-lg border border-slate-200 bg-white/80 px-3 py-2 text-sm text-slate-700">
              <span className="font-semibold">{labelById[edge.from] ?? edge.from}</span>
              <span className="mx-2 text-slate-400">↔</span>
              <span className="font-semibold">{labelById[edge.to] ?? edge.to}</span>
              <span className="ml-2 text-xs text-slate-500">
                ({t('relationships_affinity')} {edge.affinity})
              </span>
            </div>
          ))
        )}
      </div>
    </GlassPanel>
  )
}
