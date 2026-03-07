import { useTranslation } from 'react-i18next'

import { siteContent, toSiteLocale } from '../content/siteContent'
import { usePageMeta } from '../lib/usePageMeta'
import { GlassPanel } from '../ui/GlassPanel'

export function TechnologyPage() {
  const { i18n } = useTranslation()
  const locale = toSiteLocale(i18n.language)
  const content = siteContent[locale].technology

  usePageMeta({
    title: content.h1,
    description: content.sections[0]?.paragraph ?? '',
  })

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900">{content.h1}</h1>
      </header>

      {content.sections.map((section) => (
        <GlassPanel key={section.title} title={section.title}>
          <p className="text-sm leading-7 text-slate-700">{section.paragraph}</p>
          <ul className="mt-4 space-y-1 text-sm text-slate-700">
            {section.bullets.map((bullet) => (
              <li key={bullet}>• {bullet}</li>
            ))}
          </ul>
        </GlassPanel>
      ))}
    </article>
  )
}
