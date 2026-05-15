import { useEffect, useRef } from 'react'
import { Application, Graphics, Text, TextStyle, Container, Ticker } from 'pixi.js'
import { useDashboardStore } from '../store/dashboardStore'
import './Workspace.css'

const STATUS_COLOR: Record<string, number> = {
  active:   0x22c55e,
  inactive: 0x64748b,
  pending:  0xf59e0b,
}

const STATUS_BG: Record<string, number> = {
  active:   0x14532d,
  inactive: 0x1e293b,
  pending:  0x451a03,
}

// Distinct desk/zone positions for an office-like layout
const DESK_POSITIONS = [
  { x: 0.12, y: 0.18 }, { x: 0.32, y: 0.18 }, { x: 0.52, y: 0.18 }, { x: 0.72, y: 0.18 },
  { x: 0.12, y: 0.48 }, { x: 0.32, y: 0.48 }, { x: 0.52, y: 0.48 }, { x: 0.72, y: 0.48 },
  { x: 0.12, y: 0.75 }, { x: 0.32, y: 0.75 }, { x: 0.52, y: 0.75 }, { x: 0.72, y: 0.75 },
]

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

    // ── Floor / grid ─────────────────────────────────────────────────
    const floor = new Graphics()
    // subtle tile grid
    floor.lineStyle(1, 0x1e2333, 0.8)
    const TILE = 48
    for (let x = 0; x <= W; x += TILE) floor.moveTo(x, 0).lineTo(x, H)
    for (let y = 0; y <= H; y += TILE) floor.moveTo(0, y).lineTo(W, y)
    app.stage.addChild(floor)

    // corner accent dots
    const dots = new Graphics()
    dots.beginFill(0x2d3148, 0.6)
    for (let x = 0; x <= W; x += TILE)
      for (let y = 0; y <= H; y += TILE)
        dots.drawCircle(x, y, 1.2)
    dots.endFill()
    app.stage.addChild(dots)

    // ── Office furniture zones ────────────────────────────────────────
    const furniture = new Graphics()
    // Three "desk rows" — horizontal desk surfaces
    const deskRows = [
      { y: 0.13, w: 0.78, h: 0.07 },
      { y: 0.43, w: 0.78, h: 0.07 },
      { y: 0.70, w: 0.78, h: 0.07 },
    ]
    deskRows.forEach(({ y, w, h }) => {
      const rx = W * 0.10, ry = H * y, rw = W * w, rh = H * h
      furniture.beginFill(0x161b27, 1)
      furniture.lineStyle(1, 0x2d3148, 0.9)
      furniture.drawRoundedRect(rx, ry, rw, rh, 6)
      furniture.endFill()
      // desk surface sheen
      furniture.beginFill(0x1e2337, 0.5)
      furniture.drawRoundedRect(rx + 2, ry + 2, rw - 4, 4, 2)
      furniture.endFill()
    })
    app.stage.addChild(furniture)

    // ── Agent avatars ─────────────────────────────────────────────────
    const agentContainers: Array<{ c: Container; baseY: number; phase: number }> = []

    agents.forEach((agent, i) => {
      const pos = DESK_POSITIONS[i % DESK_POSITIONS.length]
      const bx = W * pos.x + W * 0.04
      const by = H * pos.y

      const avatarColor = hashColor(agent.name)
      const statusCol   = STATUS_COLOR[agent.status] ?? 0x94a3b8
      const isActive    = agent.status === 'active'

      const group = new Container()
      group.x = bx
      group.y = by

      // desk shadow
      const shadow = new Graphics()
      shadow.beginFill(0x000000, 0.25)
      shadow.drawEllipse(0, 36, 22, 6)
      shadow.endFill()
      group.addChild(shadow)

      // avatar circle
      const circle = new Graphics()
      circle.beginFill(STATUS_BG[agent.status] ?? 0x1e293b)
      circle.lineStyle(2.5, avatarColor, 0.9)
      circle.drawCircle(0, 0, 22)
      circle.endFill()
      group.addChild(circle)

      // initials text
      const initStyle = new TextStyle({
        fill: '#f1f5f9',
        fontSize: 13,
        fontWeight: 'bold',
        fontFamily: 'Inter, system-ui, sans-serif',
      })
      const initText = new Text(initials(agent.name), initStyle)
      initText.anchor.set(0.5)
      initText.x = 0
      initText.y = 0
      group.addChild(initText)

      // status dot
      const dot = new Graphics()
      dot.beginFill(statusCol)
      dot.lineStyle(2, 0x0d1117)
      dot.drawCircle(16, 16, 5)
      dot.endFill()
      group.addChild(dot)

      // active pulse ring
      if (isActive) {
        const pulse = new Graphics()
        pulse.lineStyle(1.5, statusCol, 0.35)
        pulse.drawCircle(0, 0, 30)
        group.addChild(pulse)
      }

      // name label
      const nameStyle = new TextStyle({
        fill: '#e2e8f0',
        fontSize: 10,
        fontFamily: 'Inter, system-ui, sans-serif',
        fontWeight: '600',
        align: 'center',
      })
      const nameText = new Text(agent.name, nameStyle)
      nameText.anchor.set(0.5)
      nameText.x = 0
      nameText.y = 32
      group.addChild(nameText)

      // status badge
      const badgeW = 52, badgeH = 14
      const badge = new Graphics()
      badge.beginFill(statusCol, 0.18)
      badge.lineStyle(1, statusCol, 0.5)
      badge.drawRoundedRect(-badgeW / 2, 44, badgeW, badgeH, 7)
      badge.endFill()
      group.addChild(badge)

      const statusStyle = new TextStyle({
        fill: statusCol as unknown as string,
        fontSize: 8,
        fontFamily: 'Inter, system-ui, sans-serif',
        fontWeight: 'bold',
        letterSpacing: 0.8,
        align: 'center',
      })
      const statusText = new Text(agent.status.toUpperCase(), statusStyle)
      statusText.anchor.set(0.5)
      statusText.x = 0
      statusText.y = 44 + badgeH / 2
      group.addChild(statusText)

      app.stage.addChild(group)

      agentContainers.push({
        c: group,
        baseY: by,
        phase: (i / agents.length) * Math.PI * 2,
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

    // ── Animation tick — gentle vertical float ────────────────────────
    const ticker = new Ticker()
    ticker.add(() => {
      const t = ticker.lastTime / 1000
      agentContainers.forEach(({ c, baseY, phase }) => {
        c.y = baseY + Math.sin(t * 0.9 + phase) * 3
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
        <p>Office view · {agents.length} agent{agents.length !== 1 ? 's' : ''}</p>
      </div>
      <div className="canvas-wrapper" ref={containerRef} />
    </div>
  )
}
