import { useTranslation } from 'react-i18next'

export function AboutPage() {
  const { t } = useTranslation()

  return (
    <article className="prose prose-slate max-w-none">
      <h1>{t('about_title')}</h1>
      <p>{t('about_intro')}</p>
      <p>{t('about_p1')}</p>
      <p>{t('about_p2')}</p>
      <p>{t('about_p3')}</p>
    </article>
  )
}

