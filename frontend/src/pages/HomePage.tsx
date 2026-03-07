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

  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-emerald-50 to-white p-10">
        <div className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-emerald-200/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 left-16 size-40 rounded-full bg-lime-200/40 blur-3xl" />
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-emerald-700">Aethos_io</p>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-slate-900 md:text-5xl">
            {content.home.h1}
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-600">{content.home.subtitle}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link to="/playground">
              <Button>{content.home.ctaPrimary}</Button>
            </Link>
            <Link to="/how-it-works">
              <Button variant="secondary">{content.home.ctaSecondary}</Button>
            </Link>
          </div>
        </motion.div>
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
