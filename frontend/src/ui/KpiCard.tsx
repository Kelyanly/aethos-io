import type { ReactNode } from 'react'
import clsx from 'clsx'

interface KpiCardProps {
  label: string
  value: ReactNode
  detail?: ReactNode
  className?: string
}

export function KpiCard({ label, value, detail, className }: KpiCardProps) {
  return (
    <article className={clsx('rounded-xl border border-slate-200 bg-white/80 p-3 shadow-sm', className)}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">{label}</p>
      <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{value}</p>
      {detail ? <p className="mt-1 text-xs text-slate-500">{detail}</p> : null}
    </article>
  )
}
