import { useTranslation } from 'react-i18next'

import { siteContent, toSiteLocale } from '../content/siteContent'
import { usePageMeta } from '../lib/usePageMeta'
import { GlassPanel } from '../ui/GlassPanel'

export function AgentsPage() {
  const { i18n } = useTranslation()
  const locale = toSiteLocale(i18n.language)
  const content = siteContent[locale].agents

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

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {content.cards.map((agent) => (
          <GlassPanel key={agent.id} title={`${agent.title} — ${agent.role}`}>
            <p className="text-sm text-slate-700">{agent.description}</p>
            <p className="mt-2 text-xs text-slate-600">{agent.personality.join(' · ')}</p>
            <blockquote className="mt-3 rounded-lg border border-slate-200 bg-white/80 p-3 text-sm text-slate-700">
              {agent.activity}
            </blockquote>
          </GlassPanel>
        ))}
      </section>
    </article>
  )
}
