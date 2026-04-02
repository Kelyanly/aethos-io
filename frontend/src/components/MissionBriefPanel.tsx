import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { getRoleAccent } from '../lib/roleAccent'
import type { SimulationState } from '../types/simulation'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { GlassPanel } from '../ui/GlassPanel'
import { PanelHeader } from '../ui/PanelHeader'

interface MissionBriefPanelProps {
  simulation: SimulationState
  onLaunchMission: (goal: string) => Promise<void>
}

function clampPercent(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)))
}

export function MissionBriefPanel({ simulation, onLaunchMission }: MissionBriefPanelProps) {
  const { t } = useTranslation()
  const [goal, setGoal] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const averageEnergy =
    simulation.agents.length === 0
      ? 0
      : simulation.agents.reduce((sum, agent) => sum + agent.energy, 0) / simulation.agents.length
  const latestMission = simulation.organization?.latest_mission ?? null

  const metrics = useMemo(() => {
    const projectMomentum = clampPercent(simulation.project_evolution.length * 14 + simulation.conversations.length * 6)
    const ideaVelocity = clampPercent(simulation.idea_wall.length * 18)
    const alignment = clampPercent(
      simulation.relationships.length === 0
        ? averageEnergy
        : simulation.relationships.reduce((sum, edge) => sum + Math.max(0, edge.affinity), 0) *
            (100 / (simulation.relationships.length * 5)),
    )

    return [
      {
        label: t('mission_metric_project_momentum'),
        value: projectMomentum,
      },
      {
        label: t('mission_metric_team_energy'),
        value: clampPercent(averageEnergy),
      },
      {
        label: t('mission_metric_alignment'),
        value: alignment,
      },
      {
        label: t('mission_metric_idea_velocity'),
        value: ideaVelocity,
      },
    ]
  }, [averageEnergy, simulation, t])

  const recommendedActions = useMemo(() => {
    if (latestMission?.next_actions?.length) {
      return latestMission.next_actions.slice(0, 3)
    }

    const actions: string[] = []

    if (!latestMission) {
      actions.push(t('mission_next_action_launch'))
    }
    if (averageEnergy <= 45) {
      actions.push(t('mission_next_action_recover'))
    }
    if (simulation.idea_wall.length >= 4) {
      actions.push(t('mission_next_action_focus'))
    }
    if (simulation.conversations.length <= 2) {
      actions.push(t('mission_next_action_discuss'))
    }
    if (actions.length === 0) {
      actions.push(t('mission_next_action_export'))
    }

    return actions.slice(0, 3)
  }, [averageEnergy, latestMission, simulation, t])

  async function submitMission(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    try {
      await onLaunchMission(goal)
      setGoal('')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <GlassPanel className="space-y-4">
      <PanelHeader
        title={t('mission_brief_title')}
        description={t('mission_brief_intro')}
        status={
          <div className="flex flex-wrap gap-2">
            <Badge tone="accent">{simulation.organization?.director_agent ?? 'Atlas'}</Badge>
            {latestMission?.status ? <Badge tone="neutral">{latestMission.status}</Badge> : null}
          </div>
        }
      />

      <div className="space-y-3 rounded-xl border border-slate-200 bg-white/80 p-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
            {t('mission_brief_current_objective')}
          </p>
          <p className="mt-2 text-base font-semibold text-slate-900">
            {latestMission?.goal ?? simulation.current_project}
          </p>
          <p className="mt-2 text-sm text-slate-600">
            {latestMission?.director_summary ?? t('mission_brief_empty')}
          </p>
          {typeof latestMission?.alignment_score === 'number' ? (
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone="accent">{t('mission_brief_alignment_badge', { score: latestMission.alignment_score })}</Badge>
              <Badge tone="success">
                {t('mission_brief_confidence_badge', { score: latestMission.overall_confidence ?? 0 })}
              </Badge>
            </div>
          ) : null}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {metrics.map((metric) => (
            <div key={metric.label} className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
                  {metric.label}
                </p>
                <span className="text-sm font-semibold text-slate-900">{metric.value}%</span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-slate-200">
                <div
                  className="h-2 rounded-full bg-[var(--color-accent)] transition-[width] duration-300"
                  style={{ width: `${metric.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-white/80 p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
            {t('mission_brief_recommended_actions')}
          </p>
          {latestMission ? <Badge tone="success">{t('mission_status_assigned')}</Badge> : null}
        </div>
        <ul className="space-y-2 text-sm text-slate-700">
          {recommendedActions.map((action) => (
            <li key={action} className="rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-2">
              {action}
            </li>
          ))}
        </ul>
      </div>

      {latestMission ? (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white/80 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
            {t('mission_brief_progress')}
          </p>
          <div className="space-y-2">
            {latestMission.tasks.slice(0, 3).map((task) => (
              <article key={task.id} className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                <div className="flex flex-wrap items-start gap-2">
                  <Badge style={getRoleAccent(task.owner_role)}>{task.owner_role}</Badge>
                  <Badge tone="neutral">{task.owner_agent_name}</Badge>
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-900">{task.title}</p>
                <p className="mt-1 text-sm text-slate-600">{task.rationale}</p>
              </article>
            ))}
          </div>
        </div>
      ) : null}

      <form onSubmit={submitMission} className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-700">
            {t('mission_brief_builder_label')}
          </p>
          <p className="mt-1 text-sm text-emerald-900">{t('mission_brief_builder_hint')}</p>
        </div>
        <textarea
          className="min-h-24 w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-100"
          value={goal}
          onChange={(event) => setGoal(event.target.value)}
          placeholder={t('mission_brief_placeholder')}
        />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? t('mission_brief_submitting') : t('mission_brief_button')}
        </Button>
      </form>
    </GlassPanel>
  )
}
