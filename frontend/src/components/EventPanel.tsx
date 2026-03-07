import { useTranslation } from 'react-i18next'

import type { OfficeEvent } from '../types/simulation'
import { GlassPanel } from '../ui/GlassPanel'

interface EventPanelProps {
  events: OfficeEvent[]
}

export function EventPanel({ events }: EventPanelProps) {
  const { t } = useTranslation()

  return (
    <GlassPanel title={t('panel_events_title')}>
      <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
        {events.length === 0 ? (
          <p className="text-sm text-slate-500">{t('events_empty')}</p>
        ) : (
          events.slice(0, 6).map((event, index) => (
            <article key={`${event.id}-${index}`} className="rounded-lg border border-slate-200 bg-white/80 p-3">
              <p className="text-sm font-semibold text-slate-800">{event.title}</p>
              <p className="text-xs text-slate-600">{event.description}</p>
            </article>
          ))
        )}
      </div>
    </GlassPanel>
  )
}
