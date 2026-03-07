import { useTranslation } from 'react-i18next'

import type { AgentState } from '../../types/simulation'
import { GlassPanel } from '../../ui/GlassPanel'

interface AgentThoughtsPanelProps {
  agent: AgentState | null
}

export function AgentThoughtsPanel({ agent }: AgentThoughtsPanelProps) {
  const { t } = useTranslation()

  return (
    <GlassPanel title={t('agent_thoughts_title')}>
      {!agent ? (
        <p className="text-sm text-slate-500">{t('agent_thoughts_empty')}</p>
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">{agent.name}</p>
          <p className="rounded-lg border border-slate-200 bg-white/80 p-3 text-sm text-slate-700">
            {agent.last_thought ?? t('agent_thoughts_empty')}
          </p>
          {agent.attention_target ? (
            <p className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-sm text-emerald-900">
              🎯 {agent.attention_target}
            </p>
          ) : null}
          {agent.needs ? (
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
              <p>Energy: {Math.round((agent.needs.energy ?? 0) * 100)}%</p>
              <p>Focus: {Math.round((agent.needs.focus ?? 0) * 100)}%</p>
              <p>Social: {Math.round((agent.needs.social ?? 0) * 100)}%</p>
              <p>Coffee: {Math.round((agent.needs.coffee ?? 0) * 100)}%</p>
            </div>
          ) : null}
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">{t('label_memory')}</p>
            <ul className="space-y-1 text-sm text-slate-700">
              {agent.memory.slice(0, 4).map((entry, index) => (
                <li key={`${entry}-${index}`}>• {entry}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </GlassPanel>
  )
}
