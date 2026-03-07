import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { siteContent, toSiteLocale } from '../content/siteContent'
import { usePageMeta } from '../lib/usePageMeta'
import { Button } from '../ui/Button'
import { GlassPanel } from '../ui/GlassPanel'

export function RoadmapPage() {
  const { i18n } = useTranslation()
  const locale = toSiteLocale(i18n.language)
  const content = siteContent[locale].roadmap

  usePageMeta({
    title: content.h1,
    description: content.intro,
  })

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900">{content.h1}</h1>
        <p className="max-w-4xl text-slate-600">{content.intro}</p>
      </header>

      <section className="space-y-4">
        {content.phases.map((phase) => (
          <GlassPanel key={phase.title} title={phase.title}>
            <p className="text-sm leading-7 text-slate-700">{phase.body}</p>
          </GlassPanel>
        ))}
      </section>

      <Link to="/playground">
        <Button>Enter the Simulation</Button>
      </Link>
    </article>
  )
}
