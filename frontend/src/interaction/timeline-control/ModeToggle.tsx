import { useTranslation } from 'react-i18next'

import { GlassPanel } from '../../ui/GlassPanel'

interface ModeToggleProps {
  mode: 'spectator' | 'director'
  onChange: (mode: 'spectator' | 'director') => void
}

export function ModeToggle({ mode, onChange }: ModeToggleProps) {
  const { t } = useTranslation()

  return (
    <GlassPanel title={t('mode_title')}>
      <div className="space-y-3">
        <div className="flex rounded-full border border-slate-200 bg-white/70 p-1 text-xs font-semibold">
          <button
            className={`flex-1 rounded-full px-3 py-1.5 ${
              mode === 'spectator'
                ? 'bg-[var(--color-accent)] text-white'
                : 'text-slate-600 hover:text-slate-800'
            }`}
            onClick={() => onChange('spectator')}
          >
            {t('mode_spectator')}
          </button>
          <button
            className={`flex-1 rounded-full px-3 py-1.5 ${
              mode === 'director'
                ? 'bg-[var(--color-accent)] text-white'
                : 'text-slate-600 hover:text-slate-800'
            }`}
            onClick={() => onChange('director')}
          >
            {t('mode_director')}
          </button>
        </div>
        <p className="text-xs text-slate-600">
          {mode === 'spectator' ? t('mode_spectator_desc') : t('mode_director_desc')}
        </p>
      </div>
    </GlassPanel>
  )
}

