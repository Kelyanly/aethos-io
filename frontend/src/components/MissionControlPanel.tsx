import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import type { MissionPlan } from '../types/simulation'
import { Badge } from '../ui/Badge'
import { GlassPanel } from '../ui/GlassPanel'
import { PanelHeader } from '../ui/PanelHeader'

interface MissionControlPanelProps {
  mission: MissionPlan | null
}

function statusTone(status: string | undefined): 'neutral' | 'accent' | 'success' | 'warning' {
  if (status === 'completed') return 'success'
  if (status === 'in_progress' || status === 'active') return 'accent'
  if (status === 'blocked') return 'warning'
  return 'neutral'
}

export function MissionControlPanel({ mission }: MissionControlPanelProps) {
  const { t } = useTranslation()

  const groupedTasks = useMemo(() => {
    if (!mission) return { focus: [], queued: [], done: [] } as const
    return {
      focus: mission.tasks.filter((task) => task.status === 'in_progress'),
      queued: mission.tasks.filter((task) => task.status === 'assigned' || task.status === 'blocked'),
      done: mission.tasks.filter((task) => task.status === 'completed'),
    }
  }, [mission])

  if (!mission) {
    return (
      <GlassPanel className="space-y-3">
        <PanelHeader
          title={t('mission_control_title')}
          description={t('mission_control_empty')}
          status={<Badge tone="neutral">{t('mission_control_idle')}</Badge>}
        />
      </GlassPanel>
    )
  }

  return (
    <GlassPanel className="space-y-4">
      <PanelHeader
        title={t('mission_control_title')}
        description={mission.planner_outline}
        status={<Badge tone={statusTone(mission.status)}>{mission.status ?? t('mission_control_idle')}</Badge>}
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
            {t('mission_control_tasks_in_focus')}
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{groupedTasks.focus.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
            {t('mission_control_pending_review')}
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{mission.approval_pending_count ?? 0}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
            {t('mission_control_confidence')}
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{mission.overall_confidence ?? 0}%</p>
        </div>
      </div>

      <div className="space-y-3">
        {[
          { label: t('mission_control_focus_lane'), tasks: groupedTasks.focus },
          { label: t('mission_control_queue_lane'), tasks: groupedTasks.queued },
          { label: t('mission_control_done_lane'), tasks: groupedTasks.done.slice(0, 3) },
        ].map((lane) => (
          <section key={lane.label} className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">{lane.label}</p>
            {lane.tasks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-3 py-2 text-sm text-slate-500">
                {t('mission_control_lane_empty')}
              </div>
            ) : (
              lane.tasks.map((task) => (
                <article key={task.id} className="rounded-xl border border-slate-200 bg-white/80 p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={statusTone(task.status)}>{task.status}</Badge>
                    <Badge tone="neutral">{task.owner_agent_name}</Badge>
                    {typeof task.progress === 'number' ? <Badge tone="accent">{task.progress}%</Badge> : null}
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{task.title}</p>
                  <p className="mt-1 text-sm text-slate-600">{task.rationale}</p>
                  {task.output_summary ? (
                    <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-2 text-sm text-slate-700">
                      {task.output_summary}
                    </p>
                  ) : null}
                </article>
              ))
            )}
          </section>
        ))}
      </div>
    </GlassPanel>
  )
}
