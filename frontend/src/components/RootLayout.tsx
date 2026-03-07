import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { useSimulationStore } from '../store/simulationStore'

function LinkItem({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          'rounded-md px-3 py-2 text-sm font-medium transition-colors duration-150',
          isActive ? 'bg-white/20 text-white' : 'text-white/85 hover:bg-white/10 hover:text-white',
        ].join(' ')
      }
    >
      {label}
    </NavLink>
  )
}

function MenuGroup({
  label,
  tooltip,
  items,
}: {
  label: string
  tooltip?: string
  items: Array<{ to: string; label: string }>
}) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button
        title={tooltip}
        className="rounded-md px-3 py-2 text-sm font-medium text-white/85 transition-colors duration-150 hover:bg-white/10 hover:text-white"
        onClick={() => setIsOpen((value) => !value)}
      >
        {label} ▾
      </button>
      {isOpen ? (
        <div className="absolute left-0 top-full z-50 mt-1 min-w-52 rounded-xl border border-[var(--color-border)] bg-white p-1 shadow-lg">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className="block rounded-lg px-3 py-2 text-sm text-[var(--color-text)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-accent)]"
              onClick={() => setIsOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function RootLayout() {
  const { t, i18n } = useTranslation()
  const location = useLocation()
  const language = useSimulationStore((state) => state.language)
  const setLanguage = useSimulationStore((state) => state.setLanguage)

  async function switchLanguage(nextLanguage: 'en' | 'fr') {
    if (nextLanguage === language) return
    await setLanguage(nextLanguage)
    await i18n.changeLanguage(nextLanguage)
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-accent)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="size-2 rounded-full bg-[var(--color-accent-soft)] shadow-[0_0_0_6px_rgba(110,231,183,0.2)]" />
            <div>
              <p className="text-sm font-semibold tracking-wide text-white">{t('app_name')}</p>
              <p className="text-xs text-white/70">{t('header_subtitle')}</p>
            </div>
          </div>

          <nav aria-label="Main navigation" className="hidden items-center gap-2 md:flex">
            <LinkItem to="/" label={t('nav_home')} />
            <MenuGroup
              label={t('nav_explore')}
              tooltip={t('nav_explore_tooltip')}
              items={[
                { to: '/playground', label: t('nav_playground') },
                { to: '/live-office', label: t('nav_live_office') },
                { to: '/idea-wall', label: t('nav_idea_wall') },
              ]}
            />
            <LinkItem to="/how-it-works" label={t('nav_how_it_works')} />
            <LinkItem to="/agents" label={t('nav_agents')} />
            <LinkItem to="/technology" label={t('nav_technology')} />
            <LinkItem to="/research" label={t('nav_research')} />
            <LinkItem to="/about" label={t('nav_about')} />
            <NavLink
              to="/playground"
              className="ml-1 rounded-lg border border-white/10 bg-[var(--color-accent-soft)] px-3 py-2 text-sm font-semibold text-[var(--color-accent)] hover:brightness-95"
            >
              {t('nav_enter_simulation')}
            </NavLink>
          </nav>

          <div className="flex items-center gap-2 rounded-full border border-white/25 bg-white/10 p-1 text-xs font-semibold text-white">
            <button
              className={`rounded-full px-3 py-1 ${language === 'en' ? 'bg-white text-[var(--color-accent)]' : 'text-white/80'}`}
              onClick={() => {
                void switchLanguage('en')
              }}
            >
              {t('language_en')}
            </button>
            <button
              className={`rounded-full px-3 py-1 ${language === 'fr' ? 'bg-white text-[var(--color-accent)]' : 'text-white/80'}`}
              onClick={() => {
                void switchLanguage('fr')
              }}
            >
              {t('language_fr')}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6 py-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="border-t border-slate-200 py-6">
        <div className="mx-auto max-w-[1200px] px-6 text-sm text-[var(--color-text-secondary)]">
          {t('footer_note')}
        </div>
      </footer>
    </div>
  )
}
