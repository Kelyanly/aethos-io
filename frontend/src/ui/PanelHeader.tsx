import type { ReactNode } from 'react'

interface PanelHeaderProps {
  title: string
  description?: string
  status?: ReactNode
  action?: ReactNode
}

export function PanelHeader({ title, description, status, action }: PanelHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold tracking-wide text-[var(--color-text)]">{title}</h3>
          {status}
        </div>
        {description ? <p className="max-w-2xl text-sm text-slate-600">{description}</p> : null}
      </div>
      {action}
    </div>
  )
}
