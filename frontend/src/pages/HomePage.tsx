import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useEffect, useMemo } from 'react'

import { siteContent, toSiteLocale } from '../content/siteContent'
import { usePageMeta } from '../lib/usePageMeta'
import { useSimulationStore } from '../store/simulationStore'
import { Button } from '../ui/Button'
import { GlassPanel } from '../ui/GlassPanel'

export function HomePage() {
  const { i18n } = useTranslation()
  const locale = toSiteLocale(i18n.language)
  const content = siteContent[locale]
  const simulation = useSimulationStore((state) => state.simulation)
  const hydrate = useSimulationStore((state) => state.hydrate)

  usePageMeta({
    title: content.home.h1,
    description: content.home.subtitle,
    keywords:
      'AI agents simulation, multi-agent systems, AI collaboration, autonomous agents, generative agents, AI research playground',
  })

  useEffect(() => {
    if (!simulation) {
      void hydrate()
    }
  }, [hydrate, simulation])

  const latestActivity = useMemo(() => {
    if (!simulation) return []
    return simulation.conversations
      .slice(0, 4)
      .flatMap((conversation) => conversation.messages.slice(-1))
      .slice(0, 4)
  }, [simulation])

  const latestDebate = useMemo(() => {
    if (!simulation) return null
    return (
      simulation.conversations.find((conversation) => conversation.participants.length >= 2) ??
      simulation.conversations[0] ??
      null
    )
  }, [simulation])

  const missionFlow = [
    {
      step: locale === 'fr' ? 'Audit' : 'Audit',
      label: locale === 'fr' ? 'Lire le terrain' : 'Read the room',
      detail:
        locale === 'fr'
          ? 'Observer les agents, les discussions et les tensions du moment.'
          : 'Review the team, conversations, and current constraints.',
    },
    {
      step: locale === 'fr' ? 'Backlog' : 'Backlog',
      label: locale === 'fr' ? 'Choisir un focus' : 'Pick the next focus',
      detail:
        locale === 'fr'
          ? 'Transformer les idées du bureau en actions exploitables.'
          : 'Turn office ideas into concrete actions the team can execute.',
    },
    {
      step: locale === 'fr' ? 'Roadmap' : 'Roadmap',
      label: locale === 'fr' ? "Structurer l'exécution" : 'Shape the roadmap',
      detail:
        locale === 'fr'
          ? 'Aligner les rôles, la cadence et le prochain jalon.'
          : 'Align roles, cadence, and the next milestone.',
    },
  ]

  const heroMetrics = [
    {
      value: simulation?.agents.length ?? 0,
      label: locale === 'fr' ? 'agents actifs' : 'active agents',
    },
    {
      value: simulation?.conversations.length ?? 0,
      label: locale === 'fr' ? 'conversations vivantes' : 'live conversations',
    },
    {
      value: simulation?.idea_wall.length ?? 0,
      label: locale === 'fr' ? 'idées en circulation' : 'ideas in motion',
    },
  ]

  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-emerald-50 to-white p-8 md:p-10">
        <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-emerald-200/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 left-14 size-44 rounded-full bg-lime-200/40 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-0 h-full w-px bg-gradient-to-b from-transparent via-emerald-200/60 to-transparent" />

        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="relative z-10"
          >
            <p className="mb-3 inline-flex rounded-full border border-emerald-200 bg-white/85 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
              Aethos_io Lab
            </p>
            <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-slate-900 md:text-6xl">
              {content.home.h1}
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">{content.home.subtitle}</p>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-500">
              {locale === 'fr'
                ? "Le parcours commence par un audit du bureau, se transforme en backlog exploitable, puis se stabilise en roadmap que l'équipe peut réellement exécuter."
                : 'The story starts with an audit of the office, becomes an actionable backlog, and resolves into a roadmap the team can actually execute.'}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/playground">
                <Button className="shadow-[0_12px_30px_rgba(46,125,91,0.18)]">{content.home.ctaPrimary}</Button>
              </Link>
              <Link to="/projects">
                <Button variant="secondary">{locale === 'fr' ? 'Voir le lab' : 'View the lab'}</Button>
              </Link>
              <Link to="/how-it-works">
                <Button variant="ghost">{content.home.ctaSecondary}</Button>
              </Link>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {heroMetrics.map((metric) => (
                <article key={metric.label} className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm">
                  <p className="text-2xl font-semibold text-slate-900">{metric.value}</p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-slate-500">{metric.label}</p>
                </article>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.06 }}
            className="relative z-10"
          >
            <GlassPanel title={locale === 'fr' ? 'Flux de mission' : 'Mission workflow'} className="relative">
              <div className="space-y-3">
                {missionFlow.map((item, index) => (
                  <article
                    key={item.step}
                    className="flex gap-3 rounded-2xl border border-slate-200 bg-white/80 p-3"
                  >
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-muted)] text-sm font-semibold text-[var(--color-accent)]">
                      {String(index + 1).padStart(2, '0')}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700">
                          {item.step}
                        </p>
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700">
                          {locale === 'fr'
                            ? index === 0
                              ? 'observer'
                              : index === 1
                                ? 'prioriser'
                                : 'livrer'
                            : index === 0
                              ? 'observe'
                              : index === 1
                                ? 'prioritize'
                                : 'ship'}
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-slate-900">{item.label}</p>
                      <p className="mt-1 text-sm leading-6 text-slate-600">{item.detail}</p>
                    </div>
                  </article>
                ))}
              </div>
            </GlassPanel>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white/85 p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                  {locale === 'fr' ? 'Lecture du bureau' : 'Office readout'}
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  {simulation?.current_project ??
                    (locale === 'fr' ? 'Le projet courant apparaît ici.' : 'The current project appears here.')}
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white/85 p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                  {locale === 'fr' ? 'Prochaine action' : 'Next action'}
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  {locale === 'fr'
                    ? 'Ouvrez le playground pour diriger la simulation ou poser une question à l’équipe.'
                    : 'Open the playground to direct the simulation or ask the team a focused question.'}
                </p>
              </article>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <GlassPanel title={content.home.widgets.snapshotTitle}>
          <div className="grid gap-3 sm:grid-cols-2">
            <article className="rounded-xl border border-slate-200 bg-white/80 p-4">
              <p className="text-2xl font-semibold text-slate-900">{simulation?.agents.length ?? 0}</p>
              <p className="text-sm text-slate-600">{content.home.widgets.activeAgents}</p>
            </article>
            <article className="rounded-xl border border-slate-200 bg-white/80 p-4">
              <p className="text-2xl font-semibold text-slate-900">{simulation?.conversations.length ?? 0}</p>
              <p className="text-sm text-slate-600">{content.home.widgets.activeConversations}</p>
            </article>
            <article className="rounded-xl border border-slate-200 bg-white/80 p-4">
              <p className="text-base font-semibold text-slate-900">{simulation?.current_project ?? '—'}</p>
              <p className="text-sm text-slate-600">{content.home.widgets.currentProject}</p>
            </article>
            <article className="rounded-xl border border-slate-200 bg-white/80 p-4">
              <p className="text-base font-semibold text-slate-900">{simulation?.time ?? '--:--'}</p>
              <p className="text-sm text-slate-600">{content.home.widgets.officeTime}</p>
            </article>
          </div>
        </GlassPanel>
        <GlassPanel title="Inside the Aethos_io Office">
          <p className="text-sm leading-7 text-slate-700">
            Aethos_io simulates a small AI startup where autonomous agents collaborate in a shared workspace.
            Each agent has a role and participates in discussions, experiments, and project development.
            The environment evolves through the day as agents move across zones, react to events, and
            generate project ideas together.
          </p>
        </GlassPanel>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <GlassPanel title={content.home.conceptTitle}>
          <p className="text-sm leading-7 text-slate-700">{content.home.conceptParagraph}</p>
          <ul className="mt-4 space-y-2 text-sm text-slate-700">
            {content.home.featureBullets.map((item) => (
              <li key={item}>✔ {item}</li>
            ))}
          </ul>
        </GlassPanel>
        <GlassPanel title="How the Simulation Works">
          <ol className="space-y-2 text-sm text-slate-700">
            <li>1. Perception: agents observe people, zones, events, and project state.</li>
            <li>2. Memory: each agent retrieves context from recent interactions.</li>
            <li>3. Thought: a short internal thought guides the next action.</li>
            <li>4. Decision: the agent decides whether to speak, move, or continue task work.</li>
            <li>5. Action: dialogue, movement, and memory updates happen continuously.</li>
          </ol>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-600">
            {['perception', 'memory', 'thought', 'decision', 'action'].map((step) => (
              <span key={step} className="rounded-full border border-slate-200 bg-white px-3 py-1">
                {step}
              </span>
            ))}
          </div>
        </GlassPanel>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Meet the AI Team</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {siteContent[locale].agents.cards.map((card) => (
            <GlassPanel key={card.id} title={`${card.title} — ${card.role}`}>
              <p className="text-sm text-slate-700">{card.description}</p>
              <p className="mt-2 text-xs text-slate-600">{card.personality.join(' · ')}</p>
              <p className="mt-2 rounded-lg border border-slate-200 bg-white/80 p-2 text-sm text-slate-700">
                {card.activity}
              </p>
            </GlassPanel>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <GlassPanel title={content.home.widgets.activityFeed}>
          <div className="space-y-2 text-sm text-slate-700">
            {latestActivity.length === 0 ? (
              <p className="text-slate-500">No live messages yet. Start the simulation to see activity.</p>
            ) : (
              latestActivity.map((item, index) => (
                <article key={`${item.speaker_id}-${index}`} className="rounded-lg border border-slate-200 bg-white/80 p-2">
                  <p className="font-semibold">{item.speaker_name}</p>
                  <p>{item.text}</p>
                </article>
              ))
            )}
          </div>
        </GlassPanel>

        <GlassPanel title={content.home.widgets.debateWidget}>
          {latestDebate ? (
            <article className="space-y-2 text-sm text-slate-700">
              <p className="font-semibold">{latestDebate.topic}</p>
              {latestDebate.messages.slice(-3).map((message, index) => (
                <p key={`${message.speaker_id}-${index}`}>
                  <span className="font-semibold">{message.speaker_name}:</span> {message.text}
                </p>
              ))}
            </article>
          ) : (
            <p className="text-sm text-slate-500">Debates appear when agents discuss project tradeoffs.</p>
          )}
        </GlassPanel>

        <GlassPanel title={content.home.widgets.ideaTracker}>
          <div className="space-y-2 text-sm text-slate-700">
            {(simulation?.idea_wall ?? []).slice(0, 4).map((idea) => (
              <article key={idea.id} className="rounded-lg border border-slate-200 bg-white/80 p-2">
                <p>{idea.idea}</p>
                <p className="text-xs text-slate-500">{idea.source}</p>
              </article>
            ))}
          </div>
        </GlassPanel>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <GlassPanel title={content.home.technologyTitle}>
          <p className="text-sm leading-7 text-slate-700">{content.home.technologyParagraph}</p>
          <ul className="mt-4 space-y-1 text-sm text-slate-700">
            <li>• local LLM models</li>
            <li>• multi-agent architecture</li>
            <li>• memory-aware dialogue engine</li>
            <li>• pixel simulation interface</li>
          </ul>
        </GlassPanel>
        <GlassPanel title={content.home.useCasesTitle}>
          <div className="space-y-3">
            {content.home.useCases.map((useCase) => (
              <article key={useCase.title} className="rounded-lg border border-slate-200 bg-white/80 p-3">
                <p className="font-semibold text-slate-900">{useCase.title}</p>
                <p className="mt-1 text-sm text-slate-700">{useCase.body}</p>
              </article>
            ))}
          </div>
        </GlassPanel>
      </section>

      <section className="rounded-3xl border border-emerald-900/20 bg-[var(--color-accent)] p-8 text-white">
        <h2 className="text-3xl font-semibold">Step Into the Office</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-emerald-50">
          Explore the Aethos_io simulation and observe how AI agents collaborate in real time.
        </p>
        <div className="mt-5">
          <Link to="/playground">
            <Button className="bg-white text-[var(--color-accent)] hover:bg-emerald-50">Enter the Simulation</Button>
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <GlassPanel title="Research Direction">
          <p className="text-sm leading-7 text-slate-700">
            Aethos_io explores how intelligence can emerge from interactions between multiple agents,
            not from a single model response. The simulation focuses on collective reasoning and visible coordination.
          </p>
        </GlassPanel>
        <GlassPanel title="Explore More">
          <div className="space-y-2 text-sm">
            <Link className="block text-emerald-800 underline-offset-4 hover:underline" to="/how-it-works">
              See how it works
            </Link>
            <Link className="block text-emerald-800 underline-offset-4 hover:underline" to="/agents">
              Meet the agents
            </Link>
            <Link className="block text-emerald-800 underline-offset-4 hover:underline" to="/research">
              Read the research direction
            </Link>
          </div>
        </GlassPanel>
        <GlassPanel title="Office Timeline">
          <ul className="space-y-1 text-sm text-slate-700">
            <li>09:00 agents arrive</li>
            <li>11:00 coffee break</li>
            <li>14:00 meetings</li>
            <li>17:30 wrap-up</li>
          </ul>
        </GlassPanel>
      </section>
    </div>
  )
}
