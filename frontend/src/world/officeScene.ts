import EasyStar from 'easystarjs'
import Phaser from 'phaser'

import { OFFICE_DESIGN } from './officeDesignConfig'

interface SceneAgent {
  id: string
  name: string
  role: string
  mood: string
  location: string
  current_task: string
  attention_target?: string
  needs?: Record<string, number>
  state?: string
  tile_x: number
  tile_y: number
}

interface ZoneItem {
  name: string
  tile_x: number
  tile_y: number
  description?: string
}

interface OfficeMapRoom {
  id: string
  label: string
  x: number
  y: number
  w: number
  h: number
}

interface OfficeMapZone {
  name: string
  label: string
  x: number
  y: number
  w: number
  h: number
}

interface OfficeMapFurniture {
  kind: string
  x: number
  y: number
  w: number
  h: number
}

interface OfficeMapData {
  tileSize: number
  width: number
  height: number
  rooms: OfficeMapRoom[]
  zones: OfficeMapZone[]
  furniture: OfficeMapFurniture[]
}

interface AgentEntity {
  sprite: Phaser.GameObjects.Sprite
  shadow: Phaser.GameObjects.Ellipse
  label: Phaser.GameObjects.Text
  bubble: Phaser.GameObjects.Text
  statusIcon: Phaser.GameObjects.Text
  baseScale: number
  path: Phaser.Math.Vector2[]
  targetTile: Phaser.Math.Vector2
  lastDirection: 'up' | 'down' | 'left' | 'right'
  state: string
  currentTask: string
  attentionTarget: string
  bubbleUntil: number
  nextRoamAt: number
  nextRetargetAt: number
  baseY: number
  idlePhase: number
}

interface SpeechQueueItem {
  id: string
  speaker_id: string
  text: string
}

interface PendingWorldData {
  agents: SceneAgent[]
  zones: ZoneItem[]
  selectedAgentId: string | null
  speechQueue: SpeechQueueItem[]
  phase: string
}

interface AgentPalette {
  skin: string
  hair: string
  shirt: string
  pants: string
}

const FALLBACK_MAP: OfficeMapData = {
  tileSize: 24,
  width: 40,
  height: 20,
  rooms: [],
  zones: [],
  furniture: [],
}

const SKIN_TONES = OFFICE_DESIGN.agentPalette.skinTones
const HAIR_TONES = OFFICE_DESIGN.agentPalette.hairColors
const SHIRT_TONES = OFFICE_DESIGN.agentPalette.shirtColors
const PANTS_TONES = OFFICE_DESIGN.agentPalette.pantsColors
const HAIR_STYLES = ['short', 'bald', 'spiky', 'side', 'long', 'afro', 'curly', 'bun'] as const
type HairStyle = (typeof HAIR_STYLES)[number]

const AGENT_ROLE_HINTS: Record<string, string> = {
  nova: 'engineer',
  atlas: 'product',
  lyra: 'designer',
  orion: 'data',
  vega: 'marketing',
  sol: 'legal',
  kai: 'sales',
  mira: 'research',
  theo: 'ops',
  aria: 'community',
  echo: 'experimental',
  pulse: 'observer',
}

const ROLE_ICONS: Record<string, string> = {
  engineer: '⚙',
  product: '🧠',
  designer: '🎨',
  data: '📊',
  marketing: '📣',
  legal: '⚖',
  sales: '💼',
  research: '🔬',
  ops: '🛠',
  community: '💬',
  experimental: '✨',
  observer: '📡',
}

const ROLE_ACCESSORIES: Record<string, string> = {
  engineer: 'headphones',
  product: 'tablet',
  designer: 'stylus',
  data: 'glasses',
  marketing: 'badge',
  legal: 'glasses',
  sales: 'notebook',
  research: 'mug',
  ops: 'headphones',
  community: 'badge',
  experimental: 'mug',
  observer: 'tablet',
}

const AGENT_COLOR_OVERRIDES: Record<string, AgentPalette> = {
  nova: { skin: '#c68642', hair: '#1f2937', shirt: '#3b82f6', pants: '#1f2937' },
  atlas: { skin: '#e0ac69', hair: '#4b3621', shirt: '#16a34a', pants: '#334155' },
  lyra: { skin: '#f1c27d', hair: '#d946ef', shirt: '#a855f7', pants: '#111827' },
  orion: { skin: '#8d5524', hair: '#111827', shirt: '#f59e0b', pants: '#1f2937' },
  vega: { skin: '#f1c27d', hair: '#d1a26d', shirt: '#ec4899', pants: '#334155' },
  sol: { skin: '#e0ac69', hair: '#1f2937', shirt: '#64748b', pants: '#111827' },
  kai: { skin: '#c68642', hair: '#4b3621', shirt: '#ef4444', pants: '#1f2937' },
  mira: { skin: '#8d5524', hair: '#5b5b7a', shirt: '#06b6d4', pants: '#334155' },
  theo: { skin: '#c68642', hair: '#111827', shirt: '#475569', pants: '#111827' },
  aria: { skin: '#f1c27d', hair: '#8a5c3b', shirt: '#14b8a6', pants: '#334155' },
  echo: { skin: '#e0ac69', hair: '#d1a26d', shirt: '#f97316', pants: '#1f2937' },
  pulse: { skin: '#8d5524', hair: '#1f2937', shirt: '#8b5cf6', pants: '#334155' },
}

const AGENT_GENDER_STYLE: Record<string, 'feminine' | 'masculine' | 'neutral'> = {
  nova: 'feminine',
  lyra: 'feminine',
  mira: 'feminine',
  vega: 'feminine',
  aria: 'feminine',
  atlas: 'masculine',
  orion: 'masculine',
  sol: 'masculine',
  kai: 'masculine',
  theo: 'masculine',
  pulse: 'masculine',
  echo: 'neutral',
}

export class OfficeScene extends Phaser.Scene {
  private readonly bubbleMaxWidth = OFFICE_DESIGN.speechBubble.maxWidth
  private readonly bubbleMaxLines = OFFICE_DESIGN.speechBubble.maxLines
  private tileSize = 24
  private mapWidth = 40
  private mapHeight = 20
  private mapData: OfficeMapData = FALLBACK_MAP
  private pathfinder = new EasyStar.js()
  private collisionGrid: number[][] = []
  private agentEntities = new Map<string, AgentEntity>()
  private zoneOverlays = new Map<string, Phaser.GameObjects.Rectangle>()
  private zoneTextNodes: Phaser.GameObjects.Text[] = []
  private dynamicNodes: Phaser.GameObjects.GameObject[] = []
  private selectedAgentId: string | null = null
  private phase = 'arrive'
  private setAgentHandler: ((agentId: string) => void) | null = null
  private setZoneHandler: ((zoneName: string) => void) | null = null
  private paletteTexturesReady = false
  private isSceneReady = false
  private pendingWorld: PendingWorldData | null = null
  private sceneSpeechQueue: SpeechQueueItem[] = []
  private seenSpeechIds = new Set<string>()
  private seenSpeechOrder: string[] = []
  private speechQueuePrimed = false
  private nextSpeechAt = 0

  constructor() {
    super('office-scene')
  }

  preload() {
    this.load.json('office-map', '/assets/tiles/office_map.json')
  }

  create() {
    const loaded = this.cache.json.get('office-map') as OfficeMapData | undefined
    this.mapData = loaded ?? FALLBACK_MAP
    this.tileSize = this.mapData.tileSize
    this.mapWidth = this.mapData.width
    this.mapHeight = this.mapData.height

    this.createAgentTextures()
    this.drawOfficeMap()
    this.initializePathfindingGrid()

    this.cameras.main.setBounds(
      0,
      0,
      this.mapWidth * this.tileSize,
      this.mapHeight * this.tileSize,
    )
    this.cameras.main.setZoom(1.08)
    this.isSceneReady = true

    if (this.pendingWorld) {
      const snapshot = this.pendingWorld
      this.pendingWorld = null
      this.updateWorld(
        snapshot.agents,
        snapshot.zones,
        snapshot.selectedAgentId,
        snapshot.speechQueue,
        snapshot.phase,
      )
    }
  }

  setClickHandler(handler: (agentId: string) => void) {
    this.setAgentHandler = handler
  }

  setZoneClickHandler(handler: (zoneName: string) => void) {
    this.setZoneHandler = handler
  }

  updateWorld(
    agents: SceneAgent[],
    zonesFromApi: ZoneItem[],
    selectedAgentId: string | null,
    speechQueue: SpeechQueueItem[],
    phase: string,
  ) {
    if (!this.isSceneReady || !this.add || typeof this.add.sprite !== 'function') {
      this.pendingWorld = {
        agents,
        zones: zonesFromApi,
        selectedAgentId,
        speechQueue,
        phase,
      }
      return
    }

    this.phase = phase
    this.selectedAgentId = selectedAgentId
    const now = this.time.now
    this.ingestSpeechQueue(speechQueue)

    const liveIds = new Set(agents.map((agent) => agent.id))
    for (const [id, entity] of this.agentEntities.entries()) {
      if (liveIds.has(id)) continue
      entity.sprite.destroy()
      entity.shadow.destroy()
      entity.label.destroy()
      entity.bubble.destroy()
      entity.statusIcon.destroy()
      this.agentEntities.delete(id)
    }

    for (const agent of agents) {
      const targetTile = new Phaser.Math.Vector2(agent.tile_x, agent.tile_y)
      const existing = this.agentEntities.get(agent.id)

      if (!existing) {
        const x = targetTile.x * this.tileSize + this.tileSize * 0.5
        const y = targetTile.y * this.tileSize + this.tileSize * 0.5
        const baseScale = this.baseScaleForAgent(agent.id)
        this.ensureAgentTextureSet(agent.id)
        const shadow = this.add.ellipse(x, y + this.tileSize * 0.27, 14, 7, 0x000000, 0.22)
        const sprite = this.add.sprite(x, y, this.resolveTextureKey(this.agentTextureKey(agent.id, 'down', 0)))
        sprite.setScale(baseScale)
        sprite.setInteractive({ cursor: 'pointer' })
        sprite.on('pointerdown', () => {
          this.setAgentHandler?.(agent.id)
        })

        const label = this.add.text(x, y + 16, this.displayNameForAgent(agent.id, agent.name), {
          fontSize: '9px',
          color: '#213328',
          fontFamily: 'monospace',
        })
        label.setOrigin(0.5, 0)

        const bubble = this.add.text(x, y - 20, '', {
          fontSize: '10px',
          color: OFFICE_DESIGN.speechBubble.textColor,
          backgroundColor: OFFICE_DESIGN.speechBubble.backgroundColor,
          padding: { x: 4, y: 2 },
          wordWrap: { width: this.bubbleMaxWidth, useAdvancedWrap: true },
          lineSpacing: 2,
          fontFamily: 'monospace',
        })
        bubble.setOrigin(0.5, 1)
        bubble.setAlpha(0)
        bubble.setDepth(50)
        bubble.setShadow(0, 1, OFFICE_DESIGN.speechBubble.shadowColor, 2, true, true)

        const statusIcon = this.add.text(x, y - 32, this.statusIconForAgent(agent), {
          fontSize: '10px',
          color: '#1e3d2f',
        })
        statusIcon.setOrigin(0.5, 1)
        statusIcon.setAlpha(0.95)

        this.agentEntities.set(agent.id, {
          sprite,
          shadow,
          label,
          bubble,
          statusIcon,
          baseScale,
          path: [],
          targetTile,
          lastDirection: 'down',
          state: 'idle',
          currentTask: agent.current_task ?? '',
          attentionTarget: agent.attention_target ?? '',
          bubbleUntil: 0,
          nextRoamAt: now + Phaser.Math.Between(1400, 4200),
          nextRetargetAt: now,
          baseY: y,
          idlePhase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        })
      }

      const entity = this.agentEntities.get(agent.id)
      if (!entity) continue
      entity.currentTask = agent.current_task ?? ''
      entity.attentionTarget = agent.attention_target ?? ''
      entity.statusIcon.setText(this.statusIconForAgent(agent))
      entity.label.setText(this.displayNameForAgent(agent.id, agent.name))

      const tileDelta = Math.abs(entity.targetTile.x - targetTile.x) + Math.abs(entity.targetTile.y - targetTile.y)
      const shouldRetarget =
        tileDelta > 0 &&
        (entity.path.length === 0 || tileDelta >= 2 || now >= entity.nextRetargetAt)
      if (shouldRetarget) {
        entity.targetTile = targetTile
        this.calculatePathForAgent(agent.id, targetTile)
        entity.nextRetargetAt = now + 1200
      }
    }

    for (const zone of zonesFromApi) {
      const overlay = this.zoneOverlays.get(zone.name)
      if (!overlay) continue
      const active = agents.some((agent) => agent.location === zone.name)
      overlay.setFillStyle(
        active ? OFFICE_DESIGN.map.zoneOverlayActive : OFFICE_DESIGN.map.zoneOverlayIdle,
        active ? 0.18 : 0.05,
      )
    }

    this.followSelectedAgent()
  }

  update(_time: number, delta: number) {
    const now = this.time.now
    this.playNextSpeech(now)
    const visibleBubbles: Array<{ entity: AgentEntity; x: number; y: number }> = []
    for (const [agentId, entity] of this.agentEntities.entries()) {
      const speed = 40
      const dt = delta / 1000
      if (entity.path.length > 0) {
        const waypoint = entity.path[0]
        const targetX = waypoint.x * this.tileSize + this.tileSize * 0.5
        const targetY = waypoint.y * this.tileSize + this.tileSize * 0.5
        const dx = targetX - entity.sprite.x
        const dy = targetY - entity.sprite.y
        const distance = Math.hypot(dx, dy)
        entity.state = 'walking'

        if (distance < 2) {
          entity.sprite.setPosition(targetX, targetY)
          entity.path.shift()
        } else {
          const vx = (dx / distance) * speed
          const vy = (dy / distance) * speed
          entity.sprite.x += vx * dt
          entity.sprite.y += vy * dt
          if (Math.abs(dx) > Math.abs(dy)) {
            entity.lastDirection = dx > 0 ? 'right' : 'left'
          } else {
            entity.lastDirection = dy > 0 ? 'down' : 'up'
          }
          const animKey = this.agentAnimationKey(agentId, entity.lastDirection)
          if (this.anims.exists(animKey) && entity.sprite.anims.currentAnim?.key !== animKey) {
            entity.sprite.play(animKey, true)
          }
        }
      } else {
        entity.state = this.stateFromTask(entity.currentTask)
        entity.sprite.anims.stop()
        entity.sprite.setTexture(this.resolveTextureKey(this.agentTextureKey(agentId, entity.lastDirection, 0)))
        if (now > entity.nextRoamAt) {
          this.scheduleIdleRoam(agentId)
          entity.nextRoamAt = now + Phaser.Math.Between(2800, 6200)
        }
      }

      const bobOffset = entity.path.length === 0 ? Math.sin(this.time.now * 0.004 + entity.idlePhase) * 0.8 : 0
      entity.baseY = entity.sprite.y
      entity.shadow.setPosition(entity.sprite.x, entity.sprite.y + this.tileSize * 0.27)
      entity.label.setPosition(entity.sprite.x, entity.sprite.y + 16 + bobOffset)
      const bubbleBaseX = entity.sprite.x
      const bubbleBaseY = entity.sprite.y - 22 + bobOffset
      entity.bubble.setPosition(bubbleBaseX, bubbleBaseY)
      entity.statusIcon.setPosition(entity.sprite.x, entity.sprite.y - 32 + bobOffset)
      if (now > entity.bubbleUntil) {
        entity.bubble.setAlpha(0)
      }
      if (entity.bubble.alpha > 0.1) {
        visibleBubbles.push({ entity, x: bubbleBaseX, y: bubbleBaseY })
      }

      if (this.selectedAgentId === agentId) {
        entity.sprite.setScale(entity.baseScale + 0.22)
        entity.label.setColor('#123423')
        entity.label.setAlpha(1)
        entity.statusIcon.setAlpha(1)
      } else {
        entity.sprite.setScale(entity.baseScale)
        entity.label.setColor('#213328')
        entity.label.setAlpha(entity.bubble.alpha > 0.1 ? 0.18 : 0.55)
        entity.statusIcon.setAlpha(0.9)
      }
    }
    this.applyBubbleStacking(visibleBubbles)
  }

  private rememberSpeechId(id: string) {
    if (this.seenSpeechIds.has(id)) return
    this.seenSpeechIds.add(id)
    this.seenSpeechOrder.push(id)
    if (this.seenSpeechOrder.length <= 1500) return
    const staleId = this.seenSpeechOrder.shift()
    if (staleId) {
      this.seenSpeechIds.delete(staleId)
    }
  }

  private ingestSpeechQueue(incoming: SpeechQueueItem[]) {
    if (!this.speechQueuePrimed) {
      for (const item of incoming) {
        this.rememberSpeechId(item.id)
      }
      this.speechQueuePrimed = true
      return
    }

    for (const item of incoming) {
      if (this.seenSpeechIds.has(item.id)) continue
      this.rememberSpeechId(item.id)
      this.sceneSpeechQueue.push(item)
    }
  }

  private playNextSpeech(now: number) {
    if (now < this.nextSpeechAt || this.sceneSpeechQueue.length === 0) {
      return
    }

    while (this.sceneSpeechQueue.length > 0) {
      const item = this.sceneSpeechQueue.shift()
      if (!item) return
      const entity = this.agentEntities.get(item.speaker_id)
      if (!entity) continue
      for (const speakerEntity of this.agentEntities.values()) {
        speakerEntity.bubbleUntil = now
        speakerEntity.bubble.setAlpha(0)
      }
      entity.bubble.setText(this.compactBubbleText(item.text))
      entity.bubble.setAlpha(1)
      entity.bubbleUntil = now + OFFICE_DESIGN.speechBubble.durationMs
      this.nextSpeechAt = entity.bubbleUntil + 420
      return
    }
  }

  private drawOfficeMap() {
    const graphics = this.add.graphics()
    const widthPx = this.mapWidth * this.tileSize
    const heightPx = this.mapHeight * this.tileSize

    graphics.fillStyle(OFFICE_DESIGN.map.canvas, 1)
    graphics.fillRect(0, 0, widthPx, heightPx)

    const corridorY = new Set([8, 14])
    for (let y = 0; y < this.mapHeight; y += 1) {
      for (let x = 0; x < this.mapWidth; x += 1) {
        const alt = (x + y) % 2 === 0
        if (corridorY.has(y) && x > 1 && x < this.mapWidth - 2) {
          graphics.fillStyle(alt ? OFFICE_DESIGN.map.corridorLight : OFFICE_DESIGN.map.corridorAlt, 1)
        } else {
          graphics.fillStyle(alt ? OFFICE_DESIGN.map.floorLight : OFFICE_DESIGN.map.floorAlt, 1)
        }
        graphics.fillRect(x * this.tileSize, y * this.tileSize, this.tileSize - 1, this.tileSize - 1)
      }
    }

    for (const room of this.mapData.rooms) {
      const roomPalette = OFFICE_DESIGN.map.roomTints
      graphics.fillStyle(roomPalette[room.id] ?? 0xe5eded, 0.2)
      graphics.fillRect(
        room.x * this.tileSize,
        room.y * this.tileSize,
        room.w * this.tileSize,
        room.h * this.tileSize,
      )
      graphics.lineStyle(2, OFFICE_DESIGN.map.roomBorder, 0.92)
      graphics.strokeRect(
        room.x * this.tileSize,
        room.y * this.tileSize,
        room.w * this.tileSize,
        room.h * this.tileSize,
      )
      const label = this.add.text(
        (room.x + room.w * 0.5) * this.tileSize,
        room.y * this.tileSize + 4,
        room.label.toLowerCase(),
        {
          fontSize: '9px',
          color: OFFICE_DESIGN.map.roomLabelText,
          backgroundColor: 'rgba(255,255,255,0.72)',
          padding: { x: 4, y: 1 },
          fontFamily: 'monospace',
        },
      )
      label.setOrigin(0.5, 0)
      this.zoneTextNodes.push(label)
    }

    for (const furniture of this.mapData.furniture) {
      const color = OFFICE_DESIGN.map.furniturePalette[furniture.kind] ?? 0x7f9e8a
      graphics.fillStyle(0x4a5d53, 0.16)
      graphics.fillRect(
        furniture.x * this.tileSize + 1,
        furniture.y * this.tileSize + this.tileSize * 0.1 + 1,
        furniture.w * this.tileSize,
        furniture.h * this.tileSize,
      )
      graphics.fillStyle(color, 1)
      graphics.fillRect(
        furniture.x * this.tileSize,
        furniture.y * this.tileSize,
        furniture.w * this.tileSize,
        furniture.h * this.tileSize,
      )

      if (furniture.kind === 'screen') {
        const blink = this.add.rectangle(
          furniture.x * this.tileSize + this.tileSize * 0.5,
          furniture.y * this.tileSize + this.tileSize * 0.5,
          6,
          4,
          0xb7ffd2,
          0.75,
        )
        this.dynamicNodes.push(blink)
        this.tweens.add({
          targets: blink,
          alpha: 0.2,
          duration: 650,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
        })
      }

      if (furniture.kind === 'coffee') {
        for (let i = 0; i < 3; i += 1) {
          const steam = this.add.circle(
            furniture.x * this.tileSize + this.tileSize * 0.6 + i * 3,
            furniture.y * this.tileSize + this.tileSize * 0.4,
            1.5,
            0xffffff,
            0.45,
          )
          this.dynamicNodes.push(steam)
          this.tweens.add({
            targets: steam,
            y: steam.y - 9,
            alpha: 0.05,
            duration: 800 + i * 120,
            repeat: -1,
            ease: 'sine.out',
            yoyo: false,
            onRepeat: () => {
              steam.y = furniture.y * this.tileSize + this.tileSize * 0.4
              steam.alpha = 0.45
            },
          })
        }
      }
    }

    for (const zone of this.mapData.zones) {
      const overlay = this.add.rectangle(
        (zone.x + zone.w * 0.5) * this.tileSize,
        (zone.y + zone.h * 0.5) * this.tileSize,
        zone.w * this.tileSize,
        zone.h * this.tileSize,
        0x6b8f7a,
        0.05,
      )
      overlay.setStrokeStyle(2, 0x6ee7b7, 0.25)
      overlay.setInteractive({ cursor: 'pointer' })
      overlay.on('pointerdown', () => {
        this.setZoneHandler?.(zone.name)
      })
      this.zoneOverlays.set(zone.name, overlay)

      const zoneLabel = this.add.text(
        (zone.x + zone.w * 0.5) * this.tileSize,
        zone.y * this.tileSize - 8,
        zone.label,
        {
          fontSize: '9px',
          color: '#35506f',
          backgroundColor: 'rgba(255,255,255,0.72)',
          padding: { x: 3, y: 1 },
          fontFamily: 'monospace',
        },
      )
      zoneLabel.setOrigin(0.5, 1)
      this.zoneTextNodes.push(zoneLabel)
    }
  }

  private initializePathfindingGrid() {
    this.collisionGrid = Array.from({ length: this.mapHeight }, () => Array(this.mapWidth).fill(0))

    for (let x = 0; x < this.mapWidth; x += 1) {
      this.collisionGrid[0][x] = 1
      this.collisionGrid[this.mapHeight - 1][x] = 1
    }
    for (let y = 0; y < this.mapHeight; y += 1) {
      this.collisionGrid[y][0] = 1
      this.collisionGrid[y][this.mapWidth - 1] = 1
    }

    for (const item of this.mapData.furniture) {
      if (item.kind === 'plant' || item.kind === 'board' || item.kind === 'whiteboard') continue
      for (let y = item.y; y < item.y + item.h; y += 1) {
        for (let x = item.x; x < item.x + item.w; x += 1) {
          if (this.collisionGrid[y]?.[x] !== undefined) {
            this.collisionGrid[y][x] = 1
          }
        }
      }
    }

    this.pathfinder.setGrid(this.collisionGrid)
    this.pathfinder.setAcceptableTiles([0])
    this.pathfinder.enableDiagonals()
    this.pathfinder.disableCornerCutting()
    this.pathfinder.setIterationsPerCalculation(600)
  }

  private calculatePathForAgent(agentId: string, targetTile: Phaser.Math.Vector2) {
    const entity = this.agentEntities.get(agentId)
    if (!entity) return
    const startX = Math.floor(entity.sprite.x / this.tileSize)
    const startY = Math.floor(entity.sprite.y / this.tileSize)
    let endX = Phaser.Math.Clamp(Math.floor(targetTile.x), 1, this.mapWidth - 2)
    let endY = Phaser.Math.Clamp(Math.floor(targetTile.y), 1, this.mapHeight - 2)
    if (!this.isWalkable(endX, endY)) {
      const nearest = this.findNearbyWalkable(endX, endY)
      if (nearest) {
        endX = nearest.x
        endY = nearest.y
      }
    }

    this.pathfinder.findPath(startX, startY, endX, endY, (path) => {
      if (!path || path.length <= 1) {
        entity.path = [new Phaser.Math.Vector2(endX, endY)]
        return
      }
      entity.path = path
        .slice(1)
        .map((step) => new Phaser.Math.Vector2(step.x, step.y))
    })
    this.pathfinder.calculate()
  }

  private scheduleIdleRoam(agentId: string) {
    const entity = this.agentEntities.get(agentId)
    if (!entity) return
    const originX = Math.floor(entity.sprite.x / this.tileSize)
    const originY = Math.floor(entity.sprite.y / this.tileSize)
    const target = this.findNearbyWalkable(originX, originY, 4)
    if (!target) return
    this.calculatePathForAgent(agentId, new Phaser.Math.Vector2(target.x, target.y))
  }

  private isWalkable(tileX: number, tileY: number) {
    if (!this.collisionGrid[tileY] || this.collisionGrid[tileY][tileX] === undefined) return false
    return this.collisionGrid[tileY][tileX] === 0
  }

  private findNearbyWalkable(tileX: number, tileY: number, radius = 2) {
    for (let r = 0; r <= radius; r += 1) {
      for (let y = tileY - r; y <= tileY + r; y += 1) {
        for (let x = tileX - r; x <= tileX + r; x += 1) {
          const clampedX = Phaser.Math.Clamp(x, 1, this.mapWidth - 2)
          const clampedY = Phaser.Math.Clamp(y, 1, this.mapHeight - 2)
          if (this.isWalkable(clampedX, clampedY)) {
            return { x: clampedX, y: clampedY }
          }
        }
      }
    }
    return null
  }

  private followSelectedAgent() {
    if (!this.selectedAgentId) {
      this.cameras.main.stopFollow()
      return
    }
    const entity = this.agentEntities.get(this.selectedAgentId)
    if (!entity) return
    this.cameras.main.startFollow(entity.sprite, true, 0.09, 0.09)
  }

  private stateFromTask(task?: string): string {
    const normalized = task?.toLowerCase() ?? ''
    if (normalized.includes('meeting')) return 'meeting'
    if (normalized.includes('coffee')) return 'coffee'
    if (normalized.includes('idea')) return 'thinking'
    if (normalized.includes('debug') || normalized.includes('build')) return 'working'
    return this.phase === 'leave' ? 'idle' : 'thinking'
  }

  private compactBubbleText(raw: string) {
    const normalized = raw.replace(/\s+/g, ' ').trim()
    if (!normalized) return ''
    const words = normalized.split(' ')
    const lines: string[] = []
    let current = ''
    let consumed = 0
    const maxCharsPerLine = 26

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word
      if (candidate.length <= maxCharsPerLine) {
        current = candidate
        consumed += 1
        continue
      }
      if (current) {
        lines.push(current)
      }
      current = word.length > maxCharsPerLine ? word.slice(0, maxCharsPerLine) : word
      consumed += 1
      if (lines.length >= this.bubbleMaxLines) break
    }

    if (lines.length < this.bubbleMaxLines && current) {
      lines.push(current)
    }
    const capped = lines.slice(0, this.bubbleMaxLines)
    if (consumed < words.length && capped.length > 0) {
      const tailIndex = capped.length - 1
      const tail = capped[tailIndex]
      capped[tailIndex] = tail.length >= maxCharsPerLine ? `${tail.slice(0, maxCharsPerLine - 1)}…` : `${tail}…`
    }
    return capped.join('\n')
  }

  private applyBubbleStacking(visibleBubbles: Array<{ entity: AgentEntity; x: number; y: number }>) {
    if (visibleBubbles.length <= 1) return
    visibleBubbles.sort((left, right) => left.y - right.y || left.x - right.x)
    const placed: Array<{ x: number; y: number }> = []
    for (const item of visibleBubbles) {
      let level = 0
      for (const previous of placed) {
        if (Math.abs(previous.x - item.x) < this.bubbleMaxWidth * 0.75 && Math.abs(previous.y - item.y) < 60) {
          level += 1
        }
      }
      item.entity.bubble.setPosition(item.x, item.y - level * 18)
      placed.push({ x: item.x, y: item.y - level * 18 })
    }
  }

  private statusIconForAgent(agent: SceneAgent) {
    const attention = typeof agent.attention_target === 'string' ? agent.attention_target.toLowerCase() : ''
    const task = typeof agent.current_task === 'string' ? agent.current_task.toLowerCase() : ''
    if (attention.includes('coffee') || task.includes('coffee')) return '☕'
    if (attention.includes('sync') || task.includes('meeting')) return '💬'
    if (task.includes('design')) return '🎨'
    if (task.includes('analysis') || task.includes('data')) return '📊'
    if (task.includes('debug') || task.includes('build') || task.includes('prototype')) return '⚙'
    if (attention.includes('idea') || task.includes('idea')) return '💡'
    if (agent.state === 'thinking') return '🧠'
    return this.roleIconForRole(agent.role)
  }

  private textureSlug(agentId: string) {
    return agentId.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase()
  }

  private hash(seed: string) {
    let acc = 0
    for (let index = 0; index < seed.length; index += 1) {
      acc = (acc * 31 + seed.charCodeAt(index)) >>> 0
    }
    return acc
  }

  private paletteForAgent(agentId: string): AgentPalette {
    const key = agentId.toLowerCase()
    const preset = AGENT_COLOR_OVERRIDES[key]
    if (preset) return preset
    const hash = this.hash(key)
    return {
      skin: SKIN_TONES[hash % SKIN_TONES.length],
      hair: HAIR_TONES[(hash >> 3) % HAIR_TONES.length],
      shirt: SHIRT_TONES[(hash >> 6) % SHIRT_TONES.length],
      pants: PANTS_TONES[(hash >> 9) % PANTS_TONES.length],
    }
  }

  private baseScaleForAgent(agentId: string) {
    const hash = this.hash(agentId.toLowerCase())
    return 1.88 + (hash % 5) * 0.06
  }

  private roleCategoryForAgent(agentId: string) {
    const key = agentId.toLowerCase()
    const role = AGENT_ROLE_HINTS[key]
    if (role) return role
    const categories = Object.keys(ROLE_ICONS)
    return categories[this.hash(key) % categories.length]
  }

  private hairStyleForAgent(agentId: string): HairStyle {
    const key = agentId.toLowerCase()
    const hash = this.hash(key)
    return HAIR_STYLES[hash % HAIR_STYLES.length]
  }

  private accessoryForAgent(agentId: string) {
    const role = this.roleCategoryForAgent(agentId)
    return ROLE_ACCESSORIES[role] ?? 'badge'
  }

  private genderStyleForAgent(agentId: string) {
    return AGENT_GENDER_STYLE[agentId.toLowerCase()] ?? 'neutral'
  }

  private displayNameForAgent(agentId: string, name: string) {
    const genderStyle = this.genderStyleForAgent(agentId)
    if (genderStyle === 'feminine') return `${name} ♀`
    if (genderStyle === 'masculine') return `${name} ♂`
    return `${name} •`
  }

  private agentTextureKey(agentId: string, direction: 'up' | 'down' | 'left' | 'right', frame: number) {
    return `agent-${this.textureSlug(agentId)}-${direction}-${frame}`
  }

  private agentAnimationKey(agentId: string, direction: 'up' | 'down' | 'left' | 'right') {
    return `walk-${this.textureSlug(agentId)}-${direction}`
  }

  private roleIconForRole(role: string) {
    const normalized = role.toLowerCase()
    if (normalized.includes('engineer')) return ROLE_ICONS.engineer
    if (normalized.includes('product') || normalized.includes('manager')) return ROLE_ICONS.product
    if (normalized.includes('design')) return ROLE_ICONS.designer
    if (normalized.includes('data')) return ROLE_ICONS.data
    if (normalized.includes('marketing')) return ROLE_ICONS.marketing
    if (normalized.includes('legal')) return ROLE_ICONS.legal
    if (normalized.includes('sales')) return ROLE_ICONS.sales
    if (normalized.includes('research')) return ROLE_ICONS.research
    if (normalized.includes('devops') || normalized.includes('qa') || normalized.includes('security')) return ROLE_ICONS.ops
    if (normalized.includes('community')) return ROLE_ICONS.community
    if (normalized.includes('observer')) return ROLE_ICONS.observer
    if (normalized.includes('experimental')) return ROLE_ICONS.experimental
    return '•'
  }

  private ensureAgentTextureSet(agentId: string) {
    const palette = this.paletteForAgent(agentId)
    const genderStyle = this.genderStyleForAgent(agentId)
    const hairStyle = this.hairStyleForAgent(agentId)
    const accessory = this.accessoryForAgent(agentId)
    const directions: Array<'up' | 'down' | 'left' | 'right'> = ['up', 'down', 'left', 'right']
    const pxRect = (ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w = 1, h = 1) => {
      ctx.fillStyle = color
      ctx.fillRect(x, y, w, h)
    }
    const drawHair = (ctx: CanvasRenderingContext2D, direction: 'up' | 'down' | 'left' | 'right') => {
      if (hairStyle === 'bald') return
      if (hairStyle === 'afro') {
        pxRect(ctx, palette.hair, 5, 1, 6, 3)
      } else {
        const baseX = direction === 'left' ? 5 : direction === 'right' ? 7 : 6
        pxRect(ctx, palette.hair, baseX, 1, 4, 2)
      }

      if (hairStyle === 'spiky') {
        pxRect(ctx, palette.hair, 6, 0, 1, 1)
        pxRect(ctx, palette.hair, 8, 0, 1, 1)
      }
      if (hairStyle === 'long' || hairStyle === 'side' || hairStyle === 'bun' || genderStyle === 'feminine') {
        if (direction !== 'right') pxRect(ctx, palette.hair, 5, 3, 1, 3)
        if (direction !== 'left') pxRect(ctx, palette.hair, 10, 3, 1, 3)
      }
      if (hairStyle === 'curly') {
        pxRect(ctx, palette.hair, 5, 2, 1, 1)
        pxRect(ctx, palette.hair, 10, 2, 1, 1)
      }
      if (hairStyle === 'bun') {
        pxRect(ctx, palette.hair, 7, 0, 2, 1)
      }
    }
    const drawAccessory = (ctx: CanvasRenderingContext2D, direction: 'up' | 'down' | 'left' | 'right') => {
      if (accessory === 'headphones') {
        pxRect(ctx, '#111111', 5, 3, 1, 2)
        pxRect(ctx, '#111111', 10, 3, 1, 2)
      } else if (accessory === 'glasses') {
        pxRect(ctx, '#111111', 6, 4, 4, 1)
      } else if (accessory === 'tablet' || accessory === 'notebook') {
        const accent = accessory === 'tablet' ? '#64748b' : '#7c5a3a'
        const handX = direction === 'left' ? 3 : 10
        pxRect(ctx, accent, handX, 9, 2, 2)
      } else if (accessory === 'mug') {
        const handX = direction === 'left' ? 3 : 10
        pxRect(ctx, '#f8fafc', handX, 9, 1, 2)
        pxRect(ctx, '#64748b', handX + 1, 10, 1, 1)
      } else if (accessory === 'stylus') {
        const handX = direction === 'left' ? 4 : 10
        pxRect(ctx, '#111111', handX, 9, 2, 1)
      } else if (accessory === 'badge') {
        pxRect(ctx, '#fde047', 7, 8, 1, 1)
      }
    }

    for (const direction of directions) {
      for (let frame = 0; frame < 4; frame += 1) {
        const textureKey = this.agentTextureKey(agentId, direction, frame)
        if (this.textures.exists(textureKey)) continue
        const texture = this.textures.createCanvas(textureKey, 16, 16)
        if (!texture) continue
        const ctx = texture.context
        const sway = frame % 2
        const legOffset = frame % 2 === 0 ? 0 : 1
        const shoulderWidth = genderStyle === 'masculine' ? 7 : 6
        const torsoWidth = genderStyle === 'feminine' ? 5 : 6

        ctx.clearRect(0, 0, 16, 16)

        if (direction === 'up') {
          drawHair(ctx, direction)
          pxRect(ctx, palette.skin, 6, 3, 4, 3)
          pxRect(ctx, '#111111', 7, 3, 1, 1)
          pxRect(ctx, '#111111', 8, 3, 1, 1)
          pxRect(ctx, palette.shirt, 5, 6, shoulderWidth, 4)
          pxRect(ctx, palette.pants, 5 + legOffset, 10, 2, 4)
          pxRect(ctx, palette.pants, 9 - legOffset, 10, 2, 4)
        } else if (direction === 'left') {
          drawHair(ctx, direction)
          pxRect(ctx, palette.skin, 5, 3, 4, 3)
          pxRect(ctx, '#111111', 6, 4, 1, 1)
          pxRect(ctx, '#111111', 7, 4, 1, 1)
          pxRect(ctx, palette.shirt, 4, 6, torsoWidth + 1, 4)
          pxRect(ctx, palette.pants, 4 + sway, 10, 2, 4)
          pxRect(ctx, palette.pants, 8 - sway, 10, 2, 4)
        } else if (direction === 'right') {
          drawHair(ctx, direction)
          pxRect(ctx, palette.skin, 7, 3, 4, 3)
          pxRect(ctx, '#111111', 8, 4, 1, 1)
          pxRect(ctx, '#111111', 9, 4, 1, 1)
          pxRect(ctx, palette.shirt, 6, 6, torsoWidth + 1, 4)
          pxRect(ctx, palette.pants, 6 + sway, 10, 2, 4)
          pxRect(ctx, palette.pants, 10 - sway, 10, 2, 4)
        } else {
          drawHair(ctx, direction)
          pxRect(ctx, palette.skin, 6, 3, 4, 3)
          pxRect(ctx, '#111111', 7, 4, 1, 1)
          pxRect(ctx, '#111111', 8, 4, 1, 1)
          pxRect(ctx, palette.shirt, 5, 6, shoulderWidth, 4)
          pxRect(ctx, palette.pants, 5 + legOffset, 10 + sway, 2, 4)
          pxRect(ctx, palette.pants, 9 - legOffset, 10 - sway, 2, 4)
        }
        drawAccessory(ctx, direction)

        texture.refresh()
      }

      const animKey = this.agentAnimationKey(agentId, direction)
      if (!this.anims.exists(animKey)) {
        this.anims.create({
          key: animKey,
          frames: [
            { key: this.agentTextureKey(agentId, direction, 0) },
            { key: this.agentTextureKey(agentId, direction, 1) },
            { key: this.agentTextureKey(agentId, direction, 2) },
            { key: this.agentTextureKey(agentId, direction, 3) },
          ],
          frameRate: 7,
          repeat: -1,
        })
      }
    }
  }

  private resolveTextureKey(preferred: string) {
    if (this.textures.exists(preferred)) {
      return preferred
    }
    return '__WHITE'
  }

  private createAgentTextures() {
    if (this.paletteTexturesReady) return
    Object.keys(AGENT_COLOR_OVERRIDES).forEach((agentId) => this.ensureAgentTextureSet(agentId))
    this.paletteTexturesReady = true
  }
}
