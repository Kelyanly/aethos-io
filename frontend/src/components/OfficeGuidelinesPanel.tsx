import { useTranslation } from 'react-i18next'

import { GlassPanel } from '../ui/GlassPanel'

export function OfficeGuidelinesPanel() {
  const { t } = useTranslation()

  return (
    <GlassPanel title={t('office_guidelines_title')}>
      <div className="space-y-3 text-sm leading-6 text-slate-700">
        <p>{t('office_guidelines_intro')}</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>{t('office_guidelines_item_ask')}</li>
          <li>{t('office_guidelines_item_idea')}</li>
          <li>{t('office_guidelines_item_meeting')}</li>
          <li>{t('office_guidelines_item_event')}</li>
          <li>{t('office_guidelines_item_recruit')}</li>
        </ul>
        <p>{t('office_guidelines_outro')}</p>
      </div>
    </GlassPanel>
  )
}
