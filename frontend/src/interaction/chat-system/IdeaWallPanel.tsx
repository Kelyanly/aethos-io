import { useTranslation } from 'react-i18next'

import type { IdeaItem } from '../../types/simulation'
import { GlassPanel } from '../../ui/GlassPanel'

interface IdeaWallPanelProps {
  ideas: IdeaItem[]
}

export function IdeaWallPanel({ ideas }: IdeaWallPanelProps) {
  const { t } = useTranslation()
  const noteTone = ['idea-note--green', 'idea-note--blue', 'idea-note--yellow', 'idea-note--rose']

  return (
    <GlassPanel title={t('idea_wall_title')}>
      <div className="idea-wall-stack max-h-56 space-y-3 overflow-y-auto pr-1">
        {ideas.length === 0 ? (
          <p className="text-sm text-slate-500">{t('idea_wall_empty')}</p>
        ) : (
          ideas.map((idea, index) => (
            <article
              key={`${idea.id}-${index}`}
              className={`idea-note ${noteTone[index % noteTone.length]} ${index === 0 ? 'idea-note--active' : ''}`}
            >
              <p className="text-sm font-medium text-[var(--color-text)]">{idea.idea}</p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.08em] text-[var(--color-text-secondary)]">{idea.source}</p>
            </article>
          ))
        )}
      </div>
    </GlassPanel>
  )
}
