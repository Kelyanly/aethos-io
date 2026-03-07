import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { siteContent, toSiteLocale } from '../content/siteContent'
import { usePageMeta } from '../lib/usePageMeta'
import { Button } from '../ui/Button'
import { GlassPanel } from '../ui/GlassPanel'

export function ConceptPage() {
  const { i18n } = useTranslation()
  const locale = toSiteLocale(i18n.language)
  const content = siteContent[locale].concept

  usePageMeta({
    title: content.h1,
    description: content.sections[0]?.paragraphs[0] ?? '',
  })

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900">{content.h1}</h1>
      </header>

      {content.sections.map((section) => (
        <GlassPanel key={section.title} title={section.title}>
          <div className="space-y-4 text-sm leading-7 text-slate-700">
            {section.paragraphs.map((paragraph, index) => (
              <p key={`${section.title}-${index}`}>{paragraph}</p>
            ))}
          </div>
        </GlassPanel>
      ))}

      <GlassPanel title={content.bulletsTitle}>
        <ul className="space-y-2 text-sm text-slate-700">
          {content.bullets.map((item) => (
            <li key={item}>✔ {item}</li>
          ))}
        </ul>
      </GlassPanel>

      <div className="rounded-2xl border border-emerald-900/20 bg-[var(--color-accent)] p-6 text-white">
        <p className="text-sm">Explore the simulation and see these ideas in action.</p>
        <Link to="/playground" className="mt-3 inline-block">
          <Button className="bg-white text-[var(--color-accent)] hover:bg-emerald-50">Enter the Simulation</Button>
        </Link>
      </div>
    </article>
  )
}
