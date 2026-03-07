import { useTranslation } from 'react-i18next'

import { siteContent, toSiteLocale } from '../content/siteContent'
import { usePageMeta } from '../lib/usePageMeta'
import { GlassPanel } from '../ui/GlassPanel'

export function ResearchPage() {
  const { i18n } = useTranslation()
  const locale = toSiteLocale(i18n.language)
  const content = siteContent[locale].research

  usePageMeta({
    title: content.h1,
    description: content.intro,
    keywords: 'generative agents, multi-agent systems, AI research sandbox, autonomous agents',
  })

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900">{content.h1}</h1>
        <p className="max-w-4xl text-slate-600">{content.intro}</p>
      </header>

      {content.sections.map((section) => (
        <GlassPanel key={section.title} title={section.title}>
          <p className="text-sm leading-7 text-slate-700">{section.body}</p>
        </GlassPanel>
      ))}

      <GlassPanel title={content.papersTitle}>
        <ul className="space-y-2 text-sm">
          {content.papers.map((paper) => (
            <li key={paper.url} className="rounded-lg border border-slate-200 bg-white/80 p-3">
              <a
                href={paper.url}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-emerald-800 underline-offset-4 hover:underline"
              >
                {paper.title}
              </a>
              <p className="text-xs text-slate-500">{paper.venue}</p>
            </li>
          ))}
        </ul>
      </GlassPanel>
    </article>
  )
}
