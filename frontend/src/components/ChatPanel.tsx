import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import type { AgentState, Conversation } from '../types/simulation'
import { Button } from '../ui/Button'
import { GlassPanel } from '../ui/GlassPanel'

interface ChatPanelProps {
  selectedAgent: AgentState | null
  conversations: Conversation[]
  onSend: (message: string) => Promise<void>
}

export function ChatPanel({ selectedAgent, conversations, onSend }: ChatPanelProps) {
  const { t } = useTranslation()
  const [message, setMessage] = useState('')

  const messages = useMemo(() => {
    if (!selectedAgent) return []
    return conversations
      .filter((conversation) => {
        const participants = conversation.participants
        return Array.isArray(participants) && participants.includes(selectedAgent.id)
      })
      .flatMap((conversation) => conversation.messages)
      .slice(0, 10)
      .reverse()
  }, [conversations, selectedAgent])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!message.trim()) return
    await onSend(message.trim())
    setMessage('')
  }

  return (
    <GlassPanel title={t('panel_chat_title')}>
      {selectedAgent ? (
        <div className="mb-3 rounded-lg border border-slate-200 bg-white/75 p-3">
          <p className="text-sm font-semibold text-slate-800">{selectedAgent.name}</p>
          <p className="text-xs text-slate-500">
            {t('label_role')}: {selectedAgent.role}
          </p>
          <p className="text-xs text-slate-500">
            {t('label_mood')}: {selectedAgent.mood} · {t('label_energy')}: {selectedAgent.energy}
          </p>
          <p className="text-xs text-slate-500">
            {t('label_current_task')}: {selectedAgent.current_task}
          </p>
        </div>
      ) : null}

      {!selectedAgent ? (
        <p className="text-sm text-slate-500">{t('chat_select_agent')}</p>
      ) : (
        <div className="space-y-3">
          <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
            {messages.length === 0 ? (
              <p className="text-xs text-slate-500">{t('chat_select_agent')}</p>
            ) : (
              messages.map((item, index) => (
                <div key={`${item.speaker_id}-${item.timestamp_iso}-${index}`} className="rounded-lg border border-slate-200 bg-white/80 p-2 text-sm">
                  <p className="font-semibold text-slate-700">{item.speaker_name}</p>
                  <p className="text-slate-600">{item.text}</p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={submit} className="space-y-2">
            <textarea
              className="min-h-20 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder={t('chat_placeholder')}
            />
            <Button type="submit">{t('chat_send')}</Button>
          </form>
        </div>
      )}
    </GlassPanel>
  )
}
