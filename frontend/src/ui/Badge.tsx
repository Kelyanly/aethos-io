import type { CSSProperties, ReactNode } from 'react'
import clsx from 'clsx'

type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger'

interface BadgeProps {
  children: ReactNode
  tone?: BadgeTone
  className?: string
  style?: CSSProperties
}

export function Badge({ children, tone = 'neutral', className, style }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-[0.08em] uppercase',
        tone === 'neutral' && 'border-slate-200 bg-white text-slate-600',
        tone === 'accent' && 'border-emerald-200 bg-emerald-50 text-emerald-700',
        tone === 'success' && 'border-lime-200 bg-lime-50 text-lime-700',
        tone === 'warning' && 'border-amber-200 bg-amber-50 text-amber-700',
        tone === 'danger' && 'border-rose-200 bg-rose-50 text-rose-700',
        className,
      )}
      style={style}
    >
      {children}
    </span>
  )
}
