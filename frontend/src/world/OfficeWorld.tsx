import { useEffect, useRef } from 'react'
import Phaser from 'phaser'

import type { AgentState, ZoneItem } from '../types/simulation'
import { OfficeScene } from './officeScene'

interface OfficeWorldProps {
  agents: AgentState[]
  zones: ZoneItem[]
  selectedAgentId: string | null
  speechByAgentId: Record<string, string>
  phase: string
  onAgentSelect: (agentId: string) => void
  onZoneSelect: (zoneName: string) => void
}

export function OfficeWorld({
  agents,
  zones,
  selectedAgentId,
  speechByAgentId,
  phase,
  onAgentSelect,
  onZoneSelect,
}: OfficeWorldProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const gameRef = useRef<Phaser.Game | null>(null)
  const sceneRef = useRef<OfficeScene | null>(null)

  useEffect(() => {
    if (!containerRef.current) return
    if (gameRef.current) return

    const scene = new OfficeScene()
    const game = new Phaser.Game({
      type: Phaser.CANVAS,
      width: 900,
      height: 450,
      parent: containerRef.current,
      backgroundColor: '#f5f6f4',
      pixelArt: true,
      antialias: false,
      scene: [scene],
      physics: {
        default: 'arcade',
      },
      input: {
        mouse: {
          preventDefaultWheel: false,
        },
        touch: {
          capture: false,
        },
      },
    })

    sceneRef.current = scene
    gameRef.current = game

    return () => {
      game.destroy(true)
      gameRef.current = null
      sceneRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!sceneRef.current) return
    sceneRef.current.setClickHandler(onAgentSelect)
    sceneRef.current.setZoneClickHandler(onZoneSelect)
  }, [onAgentSelect, onZoneSelect])

  useEffect(() => {
    if (!sceneRef.current) return
    sceneRef.current.updateWorld(
      agents.map((agent) => ({
        id: agent.id,
        name: agent.name,
        role: agent.role,
        mood: agent.mood,
        location: agent.location,
        current_task: agent.current_task,
        attention_target: agent.attention_target,
        needs: agent.needs,
        state: agent.state,
        tile_x: agent.tile_x,
        tile_y: agent.tile_y,
      })),
      zones,
      selectedAgentId,
      speechByAgentId,
      phase,
    )
  }, [agents, selectedAgentId, speechByAgentId, zones, phase])

  return (
    <div className="world-shell">
      <div ref={containerRef} className="world-canvas" />
    </div>
  )
}
