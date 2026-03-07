import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import type { TimelineItem } from '../types/simulation'
import { Button } from '../ui/Button'
import { GlassPanel } from '../ui/GlassPanel'

interface TimelineControlProps {
  time: string
  phase: string
  timeline: TimelineItem[]
  isAutoPlay: boolean
  simulationSpeed: 1 | 2 | 4
  onSetTimeFromSlider: (value: number) => Promise<void>
  onTick: (minutes: number) => Promise<void>
  onToggleAutoPlay: (enabled: boolean) => void
  onSetSimulationSpeed: (speed: 1 | 2 | 4) => void
}

function parseTimeToMinutes(time: string): number {
  const [hourText, minuteText] = time.split(':')
  const hour = Number(hourText)
  const minute = Number(minuteText)
  if (Number.isNaN(hour) || Number.isNaN(minute)) return 8 * 60
  return hour * 60 + minute
}

export function TimelineControl({
  time,
  phase,
  timeline,
  isAutoPlay,
  simulationSpeed,
  onSetTimeFromSlider,
  onTick,
  onToggleAutoPlay,
  onSetSimulationSpeed,
}: TimelineControlProps) {
  const { t } = useTranslation()

  const sliderValue = useMemo(() => {
    const minute = parseTimeToMinutes(time)
    const ratio = (minute - 8 * 60) / (10 * 60)
    return Math.min(1, Math.max(0, ratio))
  }, [time])

  return (
    <GlassPanel title={t('timeline_title')}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.1em] text-slate-500">{t('timeline_current_time')}</p>
            <p className="text-sm font-semibold text-slate-800">{time}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.1em] text-slate-500">{t('timeline_current_phase')}</p>
            <p className="text-sm font-semibold text-slate-800">{t(`phase_${phase}`)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                void onTick(10)
              }}
            >
              {t('actions_tick')}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                void onTick(30)
              }}
            >
              {t('actions_tick_fast')}
            </Button>
            <Button
              variant="ghost"
              onClick={() => onToggleAutoPlay(!isAutoPlay)}
            >
              {isAutoPlay ? t('actions_pause') : t('actions_resume')}
            </Button>
            <div className="ml-1 flex items-center gap-1 rounded-lg border border-slate-200 bg-white/70 p-1">
              {[1, 2, 4].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => onSetSimulationSpeed(speed as 1 | 2 | 4)}
                  className={`rounded px-2 py-1 text-xs font-semibold ${
                    simulationSpeed === speed
                      ? 'bg-emerald-700 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(sliderValue * 100)}
            onChange={(event) => {
              void onSetTimeFromSlider(Number(event.target.value) / 100)
            }}
            className="w-full accent-emerald-700"
          />
          <div className="grid grid-cols-6 gap-2 text-center text-xs text-slate-500">
            {timeline.map((item) => (
              <span key={`${item.name}-${item.hour}`}>
                {String(item.hour).padStart(2, '0')}:{String(item.minute).padStart(2, '0')}
              </span>
            ))}
          </div>
        </div>
      </div>
    </GlassPanel>
  )
}
