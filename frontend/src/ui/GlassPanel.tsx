import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import clsx from 'clsx'

interface GlassPanelProps {
  title?: string
  className?: string
  children: ReactNode
}

export function GlassPanel({ title, className, children }: GlassPanelProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className={clsx('glass-panel p-4', className)}
    >
      {title ? <h3 className="mb-3 text-sm font-semibold tracking-wide text-[var(--color-text)]">{title}</h3> : null}
      {children}
    </motion.section>
  )
}
