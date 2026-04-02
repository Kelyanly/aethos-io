import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import type { LanguageCode } from '../types/simulation'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { GlassPanel } from '../ui/GlassPanel'
import { PanelHeader } from '../ui/PanelHeader'

interface StoryExportPanelProps {
  language: LanguageCode
  shareText: string
  currentProject: string
  day: number
  onRefresh: () => Promise<string>
}

export function StoryExportPanel({
  language,
  shareText,
  currentProject,
  day,
  onRefresh,
}: StoryExportPanelProps) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [latestText, setLatestText] = useState(shareText)

  useEffect(() => {
    setLatestText(shareText)
  }, [shareText])

  const exportText = latestText || shareText
  const shareUrl = useMemo(() => {
    const safeProject = currentProject.trim().toLowerCase().replace(/\s+/g, '-')
    return `/projects?day=${day}&project=${safeProject || 'aethos-io'}&lang=${language}`
  }, [currentProject, day, language])

  async function refreshShareText() {
    setIsRefreshing(true)
    try {
      const nextText = await onRefresh()
      setLatestText(nextText)
    } finally {
      setIsRefreshing(false)
    }
  }

  async function copyExport() {
    const payload = `${exportText || t('story_export_empty')}\n\n${shareUrl}`
    await navigator.clipboard.writeText(payload)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1200)
  }

  return (
    <GlassPanel className="space-y-4">
      <PanelHeader
        title={t('story_export_title')}
        description={t('story_export_intro')}
        status={<Badge tone="accent">{t('story_export_live')}</Badge>}
      />

      <div className="rounded-xl border border-slate-200 bg-white/80 p-4">
        <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
          {exportText || t('story_export_empty')}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
          {t('story_export_link_label')}
        </p>
        <p className="mt-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-600">
          {shareUrl}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="secondary" onClick={() => void refreshShareText()} disabled={isRefreshing}>
          {isRefreshing ? t('story_export_refreshing') : t('story_export_refresh')}
        </Button>
        <Button type="button" onClick={() => void copyExport()}>
          {copied ? t('story_export_copied') : t('story_export_copy')}
        </Button>
      </div>
    </GlassPanel>
  )
}
