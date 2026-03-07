import { useTranslation } from 'react-i18next'

import { Button } from '../../ui/Button'
import { GlassPanel } from '../../ui/GlassPanel'

interface EventControlsProps {
  onTriggerEvent: () => Promise<void>
}

export function EventControls({ onTriggerEvent }: EventControlsProps) {
  const { t } = useTranslation()

  return (
    <GlassPanel title={t('event_controls_title')}>
      <Button variant="secondary" onClick={() => {
        void onTriggerEvent()
      }}>
        {t('actions_trigger_event')}
      </Button>
      <p className="mt-2 text-xs text-slate-500">{t('event_controls_hint')}</p>
    </GlassPanel>
  )
}
