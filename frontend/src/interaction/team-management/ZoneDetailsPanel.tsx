import { useTranslation } from 'react-i18next'

import type { AgentState, ZoneItem } from '../../types/simulation'
import { GlassPanel } from '../../ui/GlassPanel'

interface ZoneDetailsPanelProps {
  zone: ZoneItem | null
  agents: AgentState[]
}

export function ZoneDetailsPanel({ zone, agents }: ZoneDetailsPanelProps) {
  const { t } = useTranslation()

  const occupants = zone ? agents.filter((agent) => agent.location === zone.name) : []

  return (
    <GlassPanel title={t('zone_details_title')}>
      {!zone ? (
        <p className="text-sm text-slate-500">{t('zone_details_empty')}</p>
      ) : (
        <div className="space-y-3">
          <div className="rounded-lg border border-slate-200 bg-white/80 p-3">
            <p className="text-sm font-semibold text-slate-800">{zone.name}</p>
            <p className="text-xs text-slate-600">{zone.description ?? t('zone_details_default')}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
              {t('zone_occupants_title')}
            </p>
            {occupants.length === 0 ? (
              <p className="mt-1 text-sm text-slate-500">{t('zone_occupants_empty')}</p>
            ) : (
              <ul className="mt-1 space-y-1 text-sm text-slate-700">
                {occupants.map((agent) => (
                  <li key={agent.id}>
                    • {agent.name} · {agent.current_task}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </GlassPanel>
  )
}

