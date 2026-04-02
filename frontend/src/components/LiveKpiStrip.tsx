import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import type { SimulationState } from '../types/simulation'
import { Badge } from '../ui/Badge'
import { KpiCard } from '../ui/KpiCard'

interface LiveKpiStripProps {
  simulation: SimulationState
}

function getProjectHealth(simulation: SimulationState) {
  const averageEnergy =
    simulation.agents.length === 0
      ? 0
      : simulation.agents.reduce((sum, agent) => sum + agent.energy, 0) / simulation.agents.length

  if (averageEnergy >= 68 && simulation.project_evolution.length >= 2) {
    return 'strong'
  }
  if (averageEnergy <= 40) {
    return 'attention'
  }
  return 'steady'
}

export function LiveKpiStrip({ simulation }: LiveKpiStripProps) {
  const { t } = useTranslation()

  const metrics = useMemo(() => {
    const health = getProjectHealth(simulation)
    const activeMission = simulation.organization?.latest_mission

    return [
      {
        label: t('kpi_active_agents'),
        value: simulation.agents.length,
        detail: t('kpi_active_agents_detail'),
      },
      {
        label: t('kpi_conversations'),
        value: simulation.conversations.length,
        detail: t(`phase_${simulation.phase}`),
      },
      {
        label: t('kpi_project_health'),
        value: t(`kpi_project_health_${health}`),
        detail: simulation.current_project,
      },
      {
        label: t('kpi_idea_velocity'),
        value: simulation.idea_wall.length,
        detail: t('kpi_idea_velocity_detail'),
      },
      {
        label: t('kpi_active_mission'),
        value: activeMission ? activeMission.tasks.length : '—',
        detail: activeMission?.goal ?? t('kpi_active_mission_empty'),
      },
    ]
  }, [simulation, t])

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700">{t('live_strip_title')}</p>
          <p className="text-sm text-slate-600">{t('live_strip_subtitle')}</p>
        </div>
        <Badge tone="accent" className="live-badge">
          {t('live_badge')}
        </Badge>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {metrics.map((metric) => (
          <KpiCard
            key={metric.label}
            label={metric.label}
            value={metric.value}
            detail={metric.detail}
            className="min-w-[170px] flex-1"
          />
        ))}
      </div>
    </section>
  )
}
