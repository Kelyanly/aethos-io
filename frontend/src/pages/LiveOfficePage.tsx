import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { usePageMeta } from '../lib/usePageMeta'
import { useSimulationStore } from '../store/simulationStore'
import { Button } from '../ui/Button'
import { GlassPanel } from '../ui/GlassPanel'

export function LiveOfficePage() {
  const { t } = useTranslation()
  const simulation = useSimulationStore((state) => state.simulation)
  const hydrate = useSimulationStore((state) => state.hydrate)

  usePageMeta({
    title: 'Live Office',
    description: 'Live office snapshot with active agents, conversations, and current project state.',
  })

  useEffect(() => {
    if (!simulation) {
      void hydrate()
    }
  }, [hydrate, simulation])

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Live Office</h1>
        <p className="max-w-4xl text-slate-600">
          Real-time snapshot of the Aethos_io office simulation.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <GlassPanel title="Agents Active">
          <p className="text-3xl font-semibold text-slate-900">{simulation?.agents.length ?? 0}</p>
        </GlassPanel>
        <GlassPanel title="Conversations">
          <p className="text-3xl font-semibold text-slate-900">{simulation?.conversations.length ?? 0}</p>
        </GlassPanel>
        <GlassPanel title="Ideas Generated">
          <p className="text-3xl font-semibold text-slate-900">{simulation?.idea_wall.length ?? 0}</p>
        </GlassPanel>
        <GlassPanel title="Office Time">
          <p className="text-3xl font-semibold text-slate-900">{simulation?.time ?? '--:--'}</p>
        </GlassPanel>
      </section>

      <GlassPanel title="Current Project">
        <p className="text-lg font-semibold text-slate-900">{simulation?.current_project ?? '—'}</p>
        <p className="mt-2 text-sm text-slate-700">{simulation?.story_share_text ?? ''}</p>
      </GlassPanel>

      <Link to="/playground">
        <Button>{t('hero_cta_play')}</Button>
      </Link>
    </article>
  )
}
