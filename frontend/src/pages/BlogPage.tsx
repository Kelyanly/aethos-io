import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { siteContent, toSiteLocale } from '../content/siteContent'
import { usePageMeta } from '../lib/usePageMeta'
import { Button } from '../ui/Button'
import { GlassPanel } from '../ui/GlassPanel'

export function BlogPage() {
  const { i18n } = useTranslation()
  const locale = toSiteLocale(i18n.language)
  const content = siteContent[locale].blog

  usePageMeta({
    title: content.h1,
    description: content.intro,
  })

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900">{content.h1}</h1>
        <p className="max-w-4xl text-slate-600">{content.intro}</p>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        {content.posts.map((post) => (
          <GlassPanel key={post.title} title={post.title}>
            <p className="text-sm leading-7 text-slate-700">{post.excerpt}</p>
          </GlassPanel>
        ))}
      </section>

      <div className="rounded-2xl border border-slate-200 bg-white/80 p-5">
        <p className="text-sm text-slate-700">Want to test these experiments directly?</p>
        <Link className="mt-3 inline-block" to="/playground">
          <Button>Enter the Simulation</Button>
        </Link>
      </div>
    </article>
  )
}
