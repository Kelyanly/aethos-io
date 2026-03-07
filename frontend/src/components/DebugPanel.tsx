import { useTranslation } from 'react-i18next'

import type { DebugInfo } from '../types/simulation'
import { GlassPanel } from '../ui/GlassPanel'

interface DebugPanelProps {
  debug: DebugInfo | null
}

export function DebugPanel({ debug }: DebugPanelProps) {
  const { t } = useTranslation()

  return (
    <GlassPanel title={t('panel_debug_title')}>
      {!debug ? (
        <p className="text-sm text-slate-500">{t('debug_empty')}</p>
      ) : (
        <dl className="grid grid-cols-2 gap-2 text-xs text-slate-600">
          <dt className="font-semibold">{t('debug_agents')}</dt>
          <dd>{debug.agent_count}</dd>
          <dt className="font-semibold">{t('debug_events')}</dt>
          <dd>{debug.event_count}</dd>
          <dt className="font-semibold">{t('debug_conversations')}</dt>
          <dd>{debug.conversation_count}</dd>
          <dt className="font-semibold">{t('debug_ollama_model')}</dt>
          <dd>{debug.ollama_model}</dd>
        </dl>
      )}
    </GlassPanel>
  )
}
