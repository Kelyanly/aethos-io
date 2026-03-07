import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import type { SimulationState } from '../types/simulation'
import { GlassPanel } from '../ui/GlassPanel'

interface OfficeIntelligencePanelProps {
  simulation: SimulationState
}

export function OfficeIntelligencePanel({ simulation }: OfficeIntelligencePanelProps) {
  const { t } = useTranslation()

  const summary = useMemo(() => {
    const agentById = new Map(simulation.agents.map((agent) => [agent.id, agent]))
    const counts = new Map<string, number>()

    for (const conversation of simulation.conversations.slice(0, 12)) {
      for (const message of conversation.messages) {
        if (!agentById.has(message.speaker_id)) continue
        counts.set(message.speaker_id, (counts.get(message.speaker_id) ?? 0) + 1)
      }
    }

    const mostActiveId =
      [...counts.entries()].sort((left, right) => right[1] - left[1])[0]?.[0] ?? simulation.agents[0]?.id ?? null
    const mostActiveAgent = mostActiveId ? agentById.get(mostActiveId) ?? null : null

    const averageEnergy =
      simulation.agents.length === 0
        ? 0
        : simulation.agents.reduce((total, agent) => total + agent.energy, 0) / simulation.agents.length

    let moodKey = 'office_intel_mood_balanced'
    if (averageEnergy >= 65) {
      moodKey = 'office_intel_mood_productive'
    } else if (averageEnergy <= 40) {
      moodKey = 'office_intel_mood_recovering'
    }

    const focusTopic = simulation.idea_wall[0]?.idea ?? simulation.current_project
    const projectsEvolving = Math.max(simulation.projects.length, simulation.lab_projects.length)
    const conversationCount = simulation.conversations.length
    const ideasToday = simulation.idea_wall.length

    let insight = t('office_intel_insight_iterate')
    if (conversationCount >= 4 && ideasToday >= 4) {
      insight = t('office_intel_insight_collab')
    } else if (averageEnergy <= 40) {
      insight = t('office_intel_insight_recover')
    } else if (projectsEvolving >= 3) {
      insight = t('office_intel_insight_focus')
    }

    return {
      mostActiveAgent,
      focusTopic,
      teamMood: t(moodKey),
      conversationCount,
      ideasToday,
      projectsEvolving,
      insight,
    }
  }, [simulation, t])

  return (
    <GlassPanel title={t('office_intel_title')}>
      <div className="space-y-3">
        <div className="rounded-lg border border-slate-200 bg-white/80 p-3 text-sm text-slate-700">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
            {t('office_intel_most_active')}
          </p>
          <p className="mt-1 font-semibold text-slate-900">
            {summary.mostActiveAgent ? `${summary.mostActiveAgent.name} (${summary.mostActiveAgent.role})` : '—'}
          </p>
        </div>

        <div className="grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-white/80 p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
              {t('office_intel_focus_topic')}
            </p>
            <p className="mt-1 text-slate-900">{summary.focusTopic}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white/80 p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
              {t('office_intel_team_mood')}
            </p>
            <p className="mt-1 text-slate-900">{summary.teamMood}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white/80 p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
              {t('office_intel_conversations')}
            </p>
            <p className="mt-1 text-slate-900">{summary.conversationCount}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white/80 p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
              {t('office_intel_ideas_today')}
            </p>
            <p className="mt-1 text-slate-900">{summary.ideasToday}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white/80 p-3 sm:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
              {t('office_intel_projects_evolving')}
            </p>
            <p className="mt-1 text-slate-900">{summary.projectsEvolving}</p>
          </div>
        </div>

        <div className="rounded-lg border border-emerald-200 bg-emerald-50/80 p-3">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-emerald-700">
            {t('office_intel_strategic_insight')}
          </p>
          <p className="mt-1 text-sm text-emerald-900">{summary.insight}</p>
        </div>
      </div>
    </GlassPanel>
  )
}
