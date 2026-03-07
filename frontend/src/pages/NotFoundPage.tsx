import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { Button } from '../ui/Button'

export function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-8 text-center">
      <h1 className="text-3xl font-semibold text-slate-900">404</h1>
      <p className="text-slate-600">{t('route_not_found')}</p>
      <Link to="/">
        <Button>{t('nav_home')}</Button>
      </Link>
    </div>
  )
}
