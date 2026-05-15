import { useEffect, useRef } from 'react'
import {
  Application,
  Graphics,
  Sprite,
  Text,
  TextStyle,
  Container,
  Ticker,
  RenderTexture,
} from 'pixi.js'
import { useDashboardStore } from '../store/dashboardStore'
import './Workspace.css'

const STATUS_COLOR: Record<string, number> = {
  active: 0x22c55e,
  idle:   0xf59e0b,
}

/** Build a circular sprite texture for an agent */
function makeAgentTexture(
  app: Application,
  color: number,
  statusColor: number,
  label: string,
  isActive: boolean,
): RenderTexture {
  const SIZE = 56
  const container = new Container()

  // Optional pulse ring for active agents
  if (isActive) {
    const pulse = new Graphics()
    pulse.lineStyle(1.5, statusColor, 0.35)
    pulse.drawCircle(SIZE / 2, SIZE / 2, SIZE / 2 - 2)
    container.addChild(pulse)
  }

  // Main circle body
  const circle = new Graphics()
  circle.beginFill(0x1e2337)
  circle.lineStyle(2.5, color, 0.9)
  circle.drawCircle(SIZE / 2, SIZE / 2, 22)
  circle.endFill()
  container.addChild(circle)

  // Initials label
  const style = new TextStyle({
    fill: '#f1f5f9',
    fontSize: 13,
    fontWeight: 'bold',
    fontFamily: 'Inter, system-ui, sans-serif',
  })
  const text = new Text(label, style)
  text.anchor.set(0.5)
  text.x = SIZE / 2
  text.y = SIZE / 2
  container.addChild(text)

  // Status dot
  const dot = new Graphics()
  dot.beginFill(statusColor)
  dot.lineStyle(2, 0x0d1117)
  dot.drawCircle(SIZE / 2 + 16, SIZE / 2 + 14, 5)
  dot.endFill()
  container.addChild(dot)

  const texture = RenderTexture.create({ width: SIZE, height: SIZE })
  app.renderer.render(container, { renderTexture: texture })
  return texture
}

function initials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0] ?? '')
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function hashColor(str: string): number {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0
  const PALETTE = [0x7c6af7, 0x06b6d4, 0xec4899, 0xf97316, 0x84cc16, 0xa78bfa, 0x38bdf8]
  return PALETTE[h % PALETTE.length]
}

export default function Workspace() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { agents, fetchAgents } = useDashboardStore()

  useEffect(() => {
    fetchAgents()
    const id = setInterval(fetchAgents, 3000)
    return () => clearInterval(id)
  }, [fetchAgents])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const W = el.clientWidth  || 800
    const H = el.clientHeight || 520

    const app = new Application({
      width: W,
      height: H,
      backgroundColor: 0x0d1117,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    })
    el.appendChild(app.view as HTMLCanvasElement)

    // ── Grid floor ────────────────────────────────────────────────────
    const floor = new Graphics()
    floor.lineStyle(1, 0x1e2333, 0.8)
    const TILE = 48
    for (let x = 0; x <= W; x += TILE) floor.moveTo(x, 0).lineTo(x, H)
    for (let y = 0; y <= H; y += TILE) floor.moveTo(0, y).lineTo(W, y)
    app.stage.addChild(floor)

    const dots = new Graphics()
    dots.beginFill(0x2d3148, 0.6)
    for (let x = 0; x <= W; x += TILE)
      for (let y = 0; y <= H; y += TILE)
        dots.drawCircle(x, y, 1.2)
    dots.endFill()
    app.stage.addChild(dots)

    // ── Agent sprites (position from API data) ────────────────────────
    const agentEntries: Array<{ sprite: Sprite; nameText: Text; baseY: number; phase: number }> = []

    const SPRITE_SIZE = 56

    agents.forEach((agent, i) => {
      // Use normalised position from API, clamped to canvas with padding
      const px = Math.min(Math.max(agent.position.x, 0.05), 0.90)
      const py = Math.min(Math.max(agent.position.y, 0.08), 0.82)
      const cx = W * px
      const cy = H * py

      const avatarColor = hashColor(agent.name)
      const statusColor = STATUS_COLOR[agent.status] ?? 0x94a3b8
      const isActive    = agent.status === 'active'

      // Generate sprite texture
      const texture = makeAgentTexture(
        app,
        avatarColor,
        statusColor,
        initials(agent.name),
        isActive,
      )

      const sprite = new Sprite(texture)
      sprite.anchor.set(0.5)
      sprite.x = cx
      sprite.y = cy
      app.stage.addChild(sprite)

      // Name label below sprite
      const nameStyle = new TextStyle({
        fill: '#e2e8f0',
        fontSize: 10,
        fontFamily: 'Inter, system-ui, sans-serif',
        fontWeight: '600',
        align: 'center',
      })
      const nameText = new Text(agent.name, nameStyle)
      nameText.anchor.set(0.5)
      nameText.x = cx
      nameText.y = cy + SPRITE_SIZE / 2 + 6
      app.stage.addChild(nameText)

      // Status badge
      const badgeW = 52, badgeH = 14
      const badge = new Graphics()
      badge.beginFill(statusColor, 0.18)
      badge.lineStyle(1, statusColor, 0.5)
      badge.drawRoundedRect(cx - badgeW / 2, cy + SPRITE_SIZE / 2 + 18, badgeW, badgeH, 7)
      badge.endFill()
      app.stage.addChild(badge)

      const statusStyle = new TextStyle({
        fill: statusColor as unknown as string,
        fontSize: 8,
        fontFamily: 'Inter, system-ui, sans-serif',
        fontWeight: 'bold',
        letterSpacing: 0.8,
        align: 'center',
      })
      const statusText = new Text(agent.status.toUpperCase(), statusStyle)
      statusText.anchor.set(0.5)
      statusText.x = cx
      statusText.y = cy + SPRITE_SIZE / 2 + 18 + badgeH / 2
      app.stage.addChild(statusText)

      agentEntries.push({
        sprite,
        nameText,
        baseY: cy,
        phase: (i / Math.max(agents.length, 1)) * Math.PI * 2,
      })
    })

    // Empty state
    if (agents.length === 0) {
      const s = new TextStyle({ fill: '#475569', fontSize: 14, fontFamily: 'Inter, system-ui, sans-serif' })
      const t = new Text('No agents available', s)
      t.anchor.set(0.5)
      t.x = W / 2
      t.y = H / 2
      app.stage.addChild(t)
    }

    // ── Gentle float animation ────────────────────────────────────────
    const ticker = new Ticker()
    ticker.add(() => {
      const t = ticker.lastTime / 1000
      agentEntries.forEach(({ sprite, nameText, baseY, phase }) => {
        const dy = Math.sin(t * 0.9 + phase) * 3
        sprite.y   = baseY + dy
        nameText.y = baseY + dy + SPRITE_SIZE / 2 + 6
      })
    })
    ticker.start()

    return () => {
      ticker.stop()
      ticker.destroy()
      app.destroy(true, { children: true })
    }
  }, [agents])

  return (
    <div className="workspace-page">
      <div className="page-header">
        <h1>Workspace</h1>
        <p>Agent positions from /agents API · {agents.length} agent{agents.length !== 1 ? 's' : ''}</p>
      </div>
      <div className="canvas-wrapper" ref={containerRef} />
    </div>
  )
}
