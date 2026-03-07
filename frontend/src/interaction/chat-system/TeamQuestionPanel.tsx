import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '../../ui/Button'
import { GlassPanel } from '../../ui/GlassPanel'

interface TeamQuestionPanelProps {
  onAskTeam: (question: string) => Promise<void>
  onInjectIdea: (idea: string) => Promise<void>
  onImproveProject: (brief: string) => Promise<void>
}

export function TeamQuestionPanel({
  onAskTeam,
  onInjectIdea,
  onImproveProject,
}: TeamQuestionPanelProps) {
  const { t } = useTranslation()
  const [question, setQuestion] = useState('')
  const [idea, setIdea] = useState('')
  const [improvement, setImprovement] = useState('')

  return (
    <GlassPanel title={t('team_actions_title')}>
      <div className="flex gap-3 overflow-x-auto pb-1">
        <div className="min-w-[230px] flex-1 space-y-2 rounded-lg border border-slate-200 bg-white/70 p-3">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
            {t('ask_team_label')}
          </p>
          <textarea
            className="min-h-16 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder={t('ask_team_placeholder')}
          />
          <Button
            variant="secondary"
            onClick={() => {
              void onAskTeam(question)
              setQuestion('')
            }}
          >
            {t('ask_team_button')}
          </Button>
        </div>

        <div className="min-w-[230px] flex-1 space-y-2 rounded-lg border border-slate-200 bg-white/70 p-3">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
            {t('inject_idea_label')}
          </p>
          <input
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            value={idea}
            onChange={(event) => setIdea(event.target.value)}
            placeholder={t('inject_idea_placeholder')}
          />
          <Button
            variant="secondary"
            onClick={() => {
              void onInjectIdea(idea)
              setIdea('')
            }}
          >
            {t('inject_idea_button')}
          </Button>
        </div>

        <div className="min-w-[230px] flex-1 space-y-2 rounded-lg border border-slate-200 bg-white/70 p-3">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
            {t('improve_project_label')}
          </p>
          <input
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            value={improvement}
            onChange={(event) => setImprovement(event.target.value)}
            placeholder={t('improve_project_placeholder')}
          />
          <Button
            variant="secondary"
            onClick={() => {
              void onImproveProject(improvement)
              setImprovement('')
            }}
          >
            {t('improve_project_button')}
          </Button>
        </div>
      </div>
    </GlassPanel>
  )
}
