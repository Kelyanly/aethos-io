import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useSimulationStore } from '../store/simulationStore'
import { Button } from '../ui/Button'
import { GlassPanel } from '../ui/GlassPanel'

export function ProjectsPage() {
  const { t, i18n } = useTranslation()
  const simulation = useSimulationStore((state) => state.simulation)
  const hydrate = useSimulationStore((state) => state.hydrate)
  const improveCurrentProject = useSimulationStore((state) => state.improveCurrentProject)

  const [brief, setBrief] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!simulation) {
      void hydrate()
    }
  }, [hydrate, simulation])

  const evolution = simulation?.project_evolution ?? []
  const labProjects = simulation?.lab_projects ?? []
  const shareText = simulation?.story_share_text ?? ''

  async function copyShareText() {
    if (!shareText) return
    await navigator.clipboard.writeText(shareText)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1200)
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900">{t('projects_title')}</h1>
        <p className="max-w-3xl text-slate-600">{t('projects_intro')}</p>
      </header>

      <section className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <GlassPanel title={t('projects_current_title')}>
          <p className="text-2xl font-semibold text-slate-900">{simulation?.current_project ?? '-'}</p>
          <div className="mt-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">{t('projects_evolution_title')}</p>
            <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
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

        <GlassPanel title={t('projects_share_title')}>
          <p className="rounded-lg border border-slate-200 bg-white/80 p-3 whitespace-pre-wrap text-sm text-slate-700">
            {shareText || t('projects_share_empty')}
          </p>
          <Button className="mt-3" variant="secondary" onClick={copyShareText}>
            {t('projects_share_button')}
          </Button>
          {copied ? <p className="mt-2 text-xs text-emerald-700">{t('projects_share_copied')}</p> : null}
        </GlassPanel>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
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
