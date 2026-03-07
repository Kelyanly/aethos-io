import { useTranslation } from 'react-i18next'

import { GlassPanel } from '../ui/GlassPanel'

export function UseCasesPage() {
  const { t } = useTranslation()

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900">{t('use_cases_title')}</h1>
        <p className="max-w-3xl text-slate-600">{t('use_cases_intro')}</p>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <GlassPanel title={t('use_case_1_title')}>
          <p className="text-sm leading-7 text-slate-700">{t('use_case_1_body')}</p>
        </GlassPanel>
        <GlassPanel title={t('use_case_2_title')}>
          <p className="text-sm leading-7 text-slate-700">{t('use_case_2_body')}</p>
        </GlassPanel>
        <GlassPanel title={t('use_case_3_title')}>
          <p className="text-sm leading-7 text-slate-700">{t('use_case_3_body')}</p>
        </GlassPanel>
      </section>
    </div>
  )
}

