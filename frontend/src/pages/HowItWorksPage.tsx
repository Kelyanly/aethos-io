import { useTranslation } from 'react-i18next'

import { siteContent, toSiteLocale } from '../content/siteContent'
import { usePageMeta } from '../lib/usePageMeta'
import { GlassPanel } from '../ui/GlassPanel'

export function HowItWorksPage() {
  const { i18n } = useTranslation()
  const locale = toSiteLocale(i18n.language)
  const content = siteContent[locale].howItWorks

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

      <GlassPanel title={content.flowTitle}>
        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {content.flowSteps.map((step) => (
            <div key={step} className="rounded-xl border border-slate-200 bg-white/80 p-3 text-center text-sm font-medium text-slate-700">
              {step}
            </div>
          ))}
        </div>
      </GlassPanel>

      {content.sections.map((section) => (
        <GlassPanel key={section.title} title={section.title}>
          <div className="space-y-4 text-sm leading-7 text-slate-700">
            {section.paragraphs.map((paragraph, index) => (
              <p key={`${section.title}-${index}`}>{paragraph}</p>
            ))}
          </div>
        </GlassPanel>
      ))}
    </article>
  )
}
