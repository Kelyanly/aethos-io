import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { fetchStoryShareText } from '../lib/api'
import { useSimulationStore } from '../store/simulationStore'
import { StoryExportPanel } from '../components/StoryExportPanel'
import { Button } from '../ui/Button'
import { GlassPanel } from '../ui/GlassPanel'

export function ProjectsPage() {
  const { t, i18n } = useTranslation()
  const language = useSimulationStore((state) => state.language)
  const simulation = useSimulationStore((state) => state.simulation)
  const hydrate = useSimulationStore((state) => state.hydrate)
  const improveCurrentProject = useSimulationStore((state) => state.improveCurrentProject)

  const [brief, setBrief] = useState('')

  useEffect(() => {
    if (!simulation) {
      void hydrate()
    }
  }, [hydrate, simulation])

  const evolution = simulation?.project_evolution ?? []
  const labProjects = simulation?.lab_projects ?? []
  const latestMission = simulation?.organization?.latest_mission ?? null

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900">{t('projects_title')}</h1>
        <p className="max-w-3xl text-slate-600">{t('projects_intro')}</p>
      </header>

      <section className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <GlassPanel title={t('projects_current_title')}>
          <p className="text-2xl font-semibold text-slate-900">
            {latestMission?.goal ?? simulation?.current_project ?? '-'}
          </p>
          <p className="mt-3 rounded-lg border border-slate-200 bg-white/80 p-3 text-sm text-slate-700">
            {latestMission?.director_summary ?? t('projects_mission_empty')}
          </p>

          {latestMission?.next_actions?.length ? (
            <div className="mt-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
                {t('projects_next_actions_title')}
              </p>
              <ul className="space-y-2">
                {latestMission.next_actions.map((action) => (
                  <li key={action} className="rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-2 text-sm text-slate-700">
                    {action}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {latestMission ? (
            <div className="mt-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
                {t('projects_task_breakdown_title')}
              </p>
              <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                {latestMission.tasks.map((task) => (
                  <article key={task.id} className="rounded-lg border border-slate-200 bg-white/80 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-700">{task.title}</p>
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">
                        {task.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {task.owner_agent_name} · {task.owner_role}
                    </p>
                    <p className="mt-2 text-sm text-slate-600">{task.rationale}</p>
                    {task.output_summary ? (
                      <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-2 text-sm text-slate-700">
                        {task.output_summary}
                      </p>
                    ) : null}
                  </article>
                ))}
              </div>
            </div>
          ) : null}
        </GlassPanel>

        <StoryExportPanel
          language={language}
          shareText={simulation?.story_share_text ?? ''}
          currentProject={simulation?.current_project ?? 'aethos-io'}
          day={simulation?.day ?? 0}
          onRefresh={() => fetchStoryShareText(language)}
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
        <GlassPanel title={t('projects_evolution_title')}>
          <div className="space-y-2">
            <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
              {evolution.map((entry, index) => (
                <article key={`${entry.id}-${index}`} className="rounded-lg border border-slate-200 bg-white/80 p-3">
                  <p className="text-sm font-semibold text-slate-700">
                    {t('projects_day_label')} {entry.day} · {entry.agent_name}
                  </p>
                  <p className="text-sm text-slate-600">
                    {i18n.language === 'fr' ? entry.summary_fr : entry.summary_en}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </GlassPanel>

        <GlassPanel title={t('lab_projects_title')}>
          <div className="space-y-4">
            {labProjects.map((project) => (
              <article key={project.id} className="rounded-xl border border-slate-200 bg-white/80 p-4">
                <h3 className="text-lg font-semibold text-slate-900">{project.name}</h3>
                <p className="mt-1 text-sm text-slate-600">{project.problem}</p>
                <p className="mt-2 text-sm text-slate-700">{project.solution}</p>

                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">{t('lab_features_title')}</p>
                    <ul className="mt-1 space-y-1 text-sm text-slate-700">
                      {project.features.map((feature, index) => (
                        <li key={`${feature}-${index}`}>• {feature}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">{t('lab_roadmap_title')}</p>
                    <ul className="mt-1 space-y-1 text-sm text-slate-700">
                      {project.roadmap.map((roadmapItem, index) => (
                        <li key={`${roadmapItem}-${index}`}>• {roadmapItem}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </GlassPanel>

        <GlassPanel title={t('improve_project_title')}>
          <p className="text-sm text-slate-600">{t('improve_project_hint')}</p>
          <textarea
            className="mt-3 min-h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            value={brief}
            onChange={(event) => setBrief(event.target.value)}
            placeholder={t('improve_project_placeholder')}
          />
          <Button
            className="mt-3"
            onClick={() => {
              void improveCurrentProject(brief)
              setBrief('')
            }}
          >
            {t('improve_project_button')}
          </Button>
        </GlassPanel>
      </section>
    </div>
  )
}
