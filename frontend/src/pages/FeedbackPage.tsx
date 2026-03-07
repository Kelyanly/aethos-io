import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '../ui/Button'
import { GlassPanel } from '../ui/GlassPanel'

export function FeedbackPage() {
  const { t } = useTranslation()
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!message.trim()) return
    setSubmitted(true)
    setMessage('')
  }

  return (
    <div className="space-y-5">
      <header className="space-y-2">
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900">{t('feedback_title')}</h1>
        <p className="text-slate-600">{t('feedback_intro')}</p>
      </header>

      <GlassPanel>
        <form className="space-y-4" onSubmit={onSubmit}>
          <textarea
            className="min-h-36 w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none ring-emerald-200 transition focus:ring-2"
            placeholder={t('feedback_placeholder')}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
          <Button type="submit">{t('feedback_submit')}</Button>
        </form>
        {submitted ? <p className="mt-3 text-sm text-emerald-700">{t('feedback_thank_you')}</p> : null}
      </GlassPanel>
    </div>
  )
}

