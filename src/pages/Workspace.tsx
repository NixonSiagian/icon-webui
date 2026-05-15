import { useEffect, useRef } from 'react'
import { Application, Graphics, Text, TextStyle } from 'pixi.js'
import { useDashboardStore } from '../store/dashboardStore'
import './Workspace.css'

const GRID_SIZE = 40
const CARD_W = 120
const CARD_H = 80
const CARD_GAP = 24
const COLS = 4

const STATUS_COLOR: Record<string, number> = {
  active: 0x22c55e,
  inactive: 0x64748b,
  pending: 0xf59e0b,
}

export default function Workspace() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { agents, fetchAgents } = useDashboardStore()

  // Keep agents in sync (3 s refresh inherited from dashboardStore)
  useEffect(() => {
    fetchAgents()
    const id = setInterval(fetchAgents, 3000)
    return () => clearInterval(id)
  }, [fetchAgents])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const W = container.clientWidth || 800
    const H = container.clientHeight || 600

    const app = new Application({
      width: W,
      height: H,
      backgroundColor: 0x0f1117,
      antialias: true,
    })
    container.appendChild(app.view as HTMLCanvasElement)

    // ── Grid background ──────────────────────────────────────────────
    const grid = new Graphics()
    grid.lineStyle(1, 0x2d3148, 0.6)
    for (let x = 0; x <= W; x += GRID_SIZE) {
      grid.moveTo(x, 0).lineTo(x, H)
    }
    for (let y = 0; y <= H; y += GRID_SIZE) {
      grid.moveTo(0, y).lineTo(W, y)
    }
    app.stage.addChild(grid)

    // Accent dots
    const dots = new Graphics()
    dots.beginFill(0x2d3148)
    for (let x = 0; x <= W; x += GRID_SIZE) {
      for (let y = 0; y <= H; y += GRID_SIZE) {
        dots.drawCircle(x, y, 1.5)
      }
    }
    dots.endFill()
    app.stage.addChild(dots)

    // ── Agent sprites ─────────────────────────────────────────────────
    const labelStyle = new TextStyle({
      fill: '#f1f5f9',
      fontSize: 11,
      fontFamily: 'Inter, system-ui, sans-serif',
      wordWrap: true,
      wordWrapWidth: CARD_W - 16,
      align: 'center',
    })

    const statusStyle = new TextStyle({
      fontSize: 9,
      fontFamily: 'Inter, system-ui, sans-serif',
      fontWeight: 'bold',
      letterSpacing: 1,
      align: 'center',
    })

    const OFFSET_X = 40
    const OFFSET_Y = 60

    agents.forEach((agent, i) => {
      const col = i % COLS
      const row = Math.floor(i / COLS)
      const x = OFFSET_X + col * (CARD_W + CARD_GAP)
      const y = OFFSET_Y + row * (CARD_H + CARD_GAP)

      const color = STATUS_COLOR[agent.status] ?? 0x7c6af7

      // Card background
      const card = new Graphics()
      card.beginFill(0x1a1d27)
      card.lineStyle(1.5, color, 0.9)
      card.drawRoundedRect(0, 0, CARD_W, CARD_H, 10)
      card.endFill()

      // Top accent bar
      card.beginFill(color, 0.8)
      card.drawRoundedRect(0, 0, CARD_W, 4, 4)
      card.endFill()

      card.x = x
      card.y = y

      // Agent name label
      const nameText = new Text(agent.name, labelStyle)
      nameText.x = x + CARD_W / 2 - nameText.width / 2
      nameText.y = y + 14

      // Status pill background
      const pillW = 72
      const pillH = 16
      const pillX = x + CARD_W / 2 - pillW / 2
      const pillY = y + CARD_H - pillH - 10

      const pill = new Graphics()
      pill.beginFill(color, 0.18)
      pill.drawRoundedRect(pillX, pillY, pillW, pillH, 8)
      pill.endFill()

      // Status text
      const sStyle = new TextStyle({
        ...statusStyle,
        fill: color as unknown as string,
      })
      const statusText = new Text(agent.status.toUpperCase(), sStyle)
      statusText.x = pillX + pillW / 2 - statusText.width / 2
      statusText.y = pillY + pillH / 2 - statusText.height / 2

      app.stage.addChild(card)
      app.stage.addChild(nameText)
      app.stage.addChild(pill)
      app.stage.addChild(statusText)
    })

    // Empty state
    if (agents.length === 0) {
      const emptyStyle = new TextStyle({
        fill: '#475569',
        fontSize: 14,
        fontFamily: 'Inter, system-ui, sans-serif',
      })
      const empty = new Text('No agents available', emptyStyle)
      empty.x = W / 2 - empty.width / 2
      empty.y = H / 2 - empty.height / 2
      app.stage.addChild(empty)
    }

    return () => {
      app.destroy(true, { children: true })
    }
  }, [agents])

  return (
    <div className="workspace-page">
      <div className="page-header">
        <h1>Workspace</h1>
        <p>Agent canvas — {agents.length} agent{agents.length !== 1 ? 's' : ''} loaded</p>
      </div>
      <div className="canvas-wrapper" ref={containerRef} />
    </div>
  )
}
