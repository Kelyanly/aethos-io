import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '../../ui/Button'
import { GlassPanel } from '../../ui/GlassPanel'

interface MeetingControlsProps {
  topics: string[]
  onStartMeeting: (topic: string) => Promise<void>
  onStartCoffeeChat: () => Promise<void>
}

export function MeetingControls({
  topics,
  onStartMeeting,
  onStartCoffeeChat,
}: MeetingControlsProps) {
  const { t } = useTranslation()
  const [topic, setTopic] = useState(topics[0] ?? 'Product roadmap')

  return (
    <GlassPanel title={t('meeting_controls_title')}>
      <div className="space-y-3">
        <select
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
        >
          {topics.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              void onStartMeeting(topic)
            }}
          >
            {t('start_meeting_button')}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              void onStartCoffeeChat()
            }}
          >
            {t('coffee_chat_button')}
          </Button>
        </div>
      </div>
    </GlassPanel>
  )
}
