import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import type { Conversation } from '../../types/simulation'
import { Button } from '../../ui/Button'
import { GlassPanel } from '../../ui/GlassPanel'

interface AtlasCommandPanelProps {
  conversations: Conversation[]
  onAskAtlas: (message: string) => Promise<void>
}

export function AtlasCommandPanel({ conversations, onAskAtlas }: AtlasCommandPanelProps) {
  const { t } = useTranslation()
  const [message, setMessage] = useState('')
  const [isSending, setIsSending] = useState(false)

  const atlasMessages = useMemo(() => {
    return conversations
      // Keep this panel strictly 1:1 (User <-> Atlas), no team messages.
      .filter(
        (conversation) =>
          conversation.participants.length === 1 &&
          conversation.participants[0] === 'atlas' &&
          conversation.messages.some((entry) => entry.speaker_id === 'user'),
      )
      .flatMap((conversation) =>
        conversation.messages.filter(
          (message) => message.speaker_id === 'atlas' || message.speaker_id === 'user',
        ),
      )
      .sort(
        (left, right) =>
          new Date(right.timestamp_iso).getTime() - new Date(left.timestamp_iso).getTime(),
      )
      .slice(0, 14)
  }, [conversations])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const normalized = message.trim()
    if (!normalized) return
    setIsSending(true)
    try {
      await onAskAtlas(normalized)
      setMessage('')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <GlassPanel title={t('atlas_panel_title')}>
      <p className="mb-3 text-xs text-slate-600">{t('atlas_panel_subtitle')}</p>

      <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
        {atlasMessages.length === 0 ? (
          <p className="text-xs text-slate-500">{t('atlas_panel_empty')}</p>
        ) : (
          atlasMessages.map((item, index) => (
            <div
              key={`${item.speaker_id}-${item.timestamp_iso}-${index}`}
              className="rounded-lg border border-slate-200 bg-white/80 p-2 text-sm"
            >
              <p className="font-semibold text-slate-700">{item.speaker_name}</p>
              <p className="whitespace-pre-wrap text-slate-600">{item.text}</p>
            </div>
          ))
        )}
      </div>

      <form onSubmit={submit} className="mt-3 space-y-2">
        <textarea
          className="min-h-20 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={t('atlas_placeholder')}
          disabled={isSending}
        />
        <Button type="submit" disabled={isSending}>
          {isSending ? `${t('atlas_send')}...` : t('atlas_send')}
        </Button>
      </form>
    </GlassPanel>
  )
}
