import { startTransition, useDeferredValue, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { AgentPanel } from '../components/AgentPanel'
import { AgentRosterPanel } from '../components/AgentRosterPanel'
import { ChatPanel } from '../components/ChatPanel'
import { DebugPanel } from '../components/DebugPanel'
import { EventPanel } from '../components/EventPanel'
import { LiveKpiStrip } from '../components/LiveKpiStrip'
import { MissionBriefPanel } from '../components/MissionBriefPanel'
import { MissionControlPanel } from '../components/MissionControlPanel'
import { OfficeGuidelinesPanel } from '../components/OfficeGuidelinesPanel'
import { OfficeIntelligencePanel } from '../components/OfficeIntelligencePanel'
import { StoryExportPanel } from '../components/StoryExportPanel'
import { TimelineControl } from '../components/TimelineControl'
import { EventControls } from '../interaction/event-system/EventControls'
import { AtlasCommandPanel } from '../interaction/chat-system/AtlasCommandPanel'
import { IdeaWallPanel } from '../interaction/chat-system/IdeaWallPanel'
import { TeamQuestionPanel } from '../interaction/chat-system/TeamQuestionPanel'
import { MeetingControls } from '../interaction/meeting-system/MeetingControls'
import { AgentThoughtsPanel } from '../interaction/team-management/AgentThoughtsPanel'
import { RelationshipGraphPanel } from '../interaction/team-management/RelationshipGraphPanel'
import { ZoneDetailsPanel } from '../interaction/team-management/ZoneDetailsPanel'
import { ModeToggle } from '../interaction/timeline-control/ModeToggle'
import { fetchStoryShareText } from '../lib/api'
import { useSimulationStore } from '../store/simulationStore'
import { GlassPanel } from '../ui/GlassPanel'
import type { SpeechQueueItem } from '../types/simulation'
import { OfficeWorld } from '../world/OfficeWorld'

export function PlaygroundPage() {
  const { t } = useTranslation()
  const simulation = useSimulationStore((state) => state.simulation)
  const language = useSimulationStore((state) => state.language)
  const selectedAgentId = useSimulationStore((state) => state.selectedAgentId)
  const isLoading = useSimulationStore((state) => state.isLoading)
  const isAutoPlay = useSimulationStore((state) => state.isAutoPlay)
  const simulationSpeed = useSimulationStore((state) => state.simulationSpeed)
  const mode = useSimulationStore((state) => state.mode)
  const error = useSimulationStore((state) => state.error)
  const hydrate = useSimulationStore((state) => state.hydrate)
  const selectAgent = useSimulationStore((state) => state.selectAgent)
  const tick = useSimulationStore((state) => state.tick)
  const setTimeFromSlider = useSimulationStore((state) => state.setTimeFromSlider)
  const talk = useSimulationStore((state) => state.talk)
  const askTeam = useSimulationStore((state) => state.askTeam)
  const talkToAtlas = useSimulationStore((state) => state.talkToAtlas)
  const injectIdeaToOffice = useSimulationStore((state) => state.injectIdeaToOffice)
  const launchMeeting = useSimulationStore((state) => state.launchMeeting)
  const launchCoffeeChat = useSimulationStore((state) => state.launchCoffeeChat)
  const improveCurrentProject = useSimulationStore((state) => state.improveCurrentProject)
  const launchMissionPlan = useSimulationStore((state) => state.launchMissionPlan)
  const triggerEvent = useSimulationStore((state) => state.triggerEvent)
  const hire = useSimulationStore((state) => state.hire)
  const removeSelected = useSimulationStore((state) => state.removeSelected)
  const setAutoPlay = useSimulationStore((state) => state.setAutoPlay)
  const setSimulationSpeed = useSimulationStore((state) => state.setSimulationSpeed)
  const setMode = useSimulationStore((state) => state.setMode)
  const [selectedZoneName, setSelectedZoneName] = useState<string | null>(null)

  useEffect(() => {
    void hydrate()
  }, [hydrate])

  useEffect(() => {
    if (!isAutoPlay) return
    const timer = window.setInterval(() => {
      void tick(Math.max(1, 3 * simulationSpeed))
    }, 3000)
    return () => window.clearInterval(timer)
  }, [isAutoPlay, simulationSpeed, tick])

  const selectedAgent = useMemo(
    () => simulation?.agents.find((agent) => agent.id === selectedAgentId) ?? null,
    [simulation, selectedAgentId],
  )
  const deferredConversations = useDeferredValue(simulation?.conversations ?? [])
  const selectedZone = useMemo(
    () => simulation?.zones.find((zone) => zone.name === selectedZoneName) ?? null,
    [simulation?.zones, selectedZoneName],
  )

  const speechQueue = useMemo<SpeechQueueItem[]>(() => {
    const queue: SpeechQueueItem[] = []
    const chronologicalConversations = [...deferredConversations].reverse()
    for (const conversation of chronologicalConversations) {
      conversation.messages.forEach((message, index) => {
        if (message.kind !== 'agent') return
        const bubbleText = (message.bubble_text ?? message.text).trim()
        if (!bubbleText) return
        queue.push({
          id: `${conversation.id}:${index}:${message.timestamp_iso}:${message.speaker_id}`,
          speaker_id: message.speaker_id,
          text: bubbleText,
        })
      })
    }
    return queue
  }, [deferredConversations])

  return (
    <div className="mx-auto w-full max-w-[1520px] space-y-5 px-2 sm:px-4">
      <header className="space-y-2">
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900">{t('playground_title')}</h1>
        <p className="max-w-3xl text-slate-600">{t('playground_intro')}</p>
      </header>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      ) : null}

      {isLoading || !simulation ? (
        <GlassPanel>
          <p className="text-sm text-slate-600">{t('loading_simulation')}</p>
        </GlassPanel>
      ) : (
        <>
          <section className="space-y-4">
            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.5fr)_380px]">
              <div className="space-y-4">
                <LiveKpiStrip simulation={simulation} />
                <GlassPanel className="relative overflow-hidden">
                  <OfficeWorld
                    agents={simulation.agents}
                    zones={simulation.zones}
                    selectedAgentId={selectedAgentId}
                    speechQueue={speechQueue}
                    phase={simulation.phase}
                    onAgentSelect={(agentId) => {
                      startTransition(() => selectAgent(agentId))
                    }}
                    onZoneSelect={(zoneName) => setSelectedZoneName(zoneName)}
                  />
                </GlassPanel>
              </div>

              <div className="space-y-4 xl:sticky xl:top-24">
                <MissionBriefPanel
                  simulation={simulation}
                  onLaunchMission={launchMissionPlan}
                />
                <MissionControlPanel mission={simulation.organization?.latest_mission ?? null} />
                <StoryExportPanel
                  language={language}
                  shareText={simulation.story_share_text}
                  currentProject={simulation.current_project}
                  day={simulation.day}
                  onRefresh={() => fetchStoryShareText(language)}
                />
              </div>
            </div>

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)_minmax(0,0.95fr)]">
              <div className="space-y-3">
                <ModeToggle mode={mode} onChange={setMode} />
                <TeamQuestionPanel
                  onAskTeam={askTeam}
                  onInjectIdea={injectIdeaToOffice}
                  onImproveProject={improveCurrentProject}
                />
                <MeetingControls
                  topics={simulation.meeting_topics}
                  onStartMeeting={launchMeeting}
                  onStartCoffeeChat={launchCoffeeChat}
                />
                <EventControls onTriggerEvent={triggerEvent} />
              </div>

              <div className="space-y-3">
                <AgentRosterPanel
                  agents={simulation.agents}
                  selectedAgentId={selectedAgentId}
                  onSelectAgent={(agentId) => selectAgent(agentId)}
                />
              </div>

              <div className="space-y-3">
                <AgentPanel
                  agents={simulation.agents}
                  selectedAgentId={selectedAgentId}
                  onSelect={(agentId) => selectAgent(agentId)}
                  onHire={hire}
                  onRemoveSelected={removeSelected}
                  onTriggerEvent={triggerEvent}
                />
                <OfficeGuidelinesPanel />
              </div>
            </div>
          </section>

          <section className="grid auto-rows-[minmax(220px,auto)] gap-5 xl:grid-cols-3">
            <AgentThoughtsPanel agent={selectedAgent} />
            <EventPanel events={simulation.events} />
            <RelationshipGraphPanel agents={simulation.agents} edges={simulation.relationships} />

            <OfficeIntelligencePanel simulation={simulation} />
            <IdeaWallPanel ideas={simulation.idea_wall} />
            <ZoneDetailsPanel zone={selectedZone} agents={simulation.agents} />
          </section>

          <section className="grid auto-rows-[minmax(260px,auto)] gap-5 xl:grid-cols-2">
            <AtlasCommandPanel conversations={deferredConversations} onAskAtlas={talkToAtlas} />
            <ChatPanel selectedAgent={selectedAgent} conversations={deferredConversations} onSend={talk} />

            <GlassPanel title={t('panel_report_title')} className="min-h-[280px]">
              <p className="max-h-56 overflow-y-auto whitespace-pre-wrap pr-1 text-sm leading-7 text-slate-700">
                {simulation.daily_report}
              </p>
              <div className="mt-4 border-t border-slate-200 pt-3">
                <p className="text-xs uppercase tracking-[0.1em] text-slate-500">{t('label_projects')}</p>
                <ul className="mt-2 max-h-28 space-y-1 overflow-y-auto pr-1 text-sm text-slate-700">
                  {simulation.projects.map((project, index) => (
                    <li key={`${project}-${index}`}>• {project}</li>
                  ))}
                </ul>
              </div>
            </GlassPanel>

            <GlassPanel title={t('mission_output_title')} className="min-h-[280px]">
              <p className="text-lg font-semibold text-slate-900">
                {simulation.organization?.latest_mission?.goal ?? simulation.current_project}
              </p>
              <p className="mt-2 rounded-lg border border-slate-200 bg-white/80 p-3 text-sm text-slate-700">
                {simulation.organization?.latest_mission?.director_summary ?? simulation.story_share_text}
              </p>
              <div className="mt-3 space-y-2">
                {(simulation.organization?.latest_mission?.tasks ?? []).slice(0, 3).map((task) => (
                  <article key={task.id} className="rounded-lg border border-slate-200 bg-slate-50/80 p-3">
                    <p className="text-sm font-semibold text-slate-900">{task.title}</p>
                    <p className="mt-1 text-xs text-slate-600">
                      {task.owner_agent_name} · {task.status}
                    </p>
                  </article>
                ))}
              </div>
            </GlassPanel>

            <DebugPanel debug={simulation.debug} />
          </section>

          <div className="grid">
            <TimelineControl
              time={simulation.time}
              phase={simulation.phase}
              timeline={simulation.timeline}
              isAutoPlay={isAutoPlay}
              simulationSpeed={simulationSpeed}
              onSetTimeFromSlider={setTimeFromSlider}
              onTick={tick}
              onToggleAutoPlay={setAutoPlay}
              onSetSimulationSpeed={setSimulationSpeed}
            />
          </div>
        </>
      )}
    </div>
  )
}
