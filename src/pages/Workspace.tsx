import { useEffect, useRef } from 'react'
import { Application, Graphics, Ticker } from 'pixi.js'
import './Workspace.css'

const GRID_SIZE = 40
const SPRITE_COUNT = 6

interface Sprite {
  gfx: Graphics
  vx: number
  vy: number
}

export default function Workspace() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const W = container.clientWidth || 800
    const H = container.clientHeight || 600

    // Create PixiJS app
    const app = new Application({
      width: W,
      height: H,
      backgroundColor: 0x0f1117,
      antialias: true,
    })

    container.appendChild(app.view as HTMLCanvasElement)

    // Draw grid
    const grid = new Graphics()
    grid.lineStyle(1, 0x2d3148, 0.8)
    for (let x = 0; x <= W; x += GRID_SIZE) {
      grid.moveTo(x, 0)
      grid.lineTo(x, H)
    }
    for (let y = 0; y <= H; y += GRID_SIZE) {
      grid.moveTo(0, y)
      grid.lineTo(W, y)
    }
    app.stage.addChild(grid)

    // Accent dots at grid intersections
    const dots = new Graphics()
    dots.beginFill(0x2d3148)
    for (let x = 0; x <= W; x += GRID_SIZE) {
      for (let y = 0; y <= H; y += GRID_SIZE) {
        dots.drawCircle(x, y, 1.5)
      }
    }
    dots.endFill()
    app.stage.addChild(dots)

    // Create moving sprites
    const COLORS = [0x7c6af7, 0x22c55e, 0xf59e0b, 0xec4899, 0x38bdf8, 0xa78bfa]
    const sprites: Sprite[] = []

    for (let i = 0; i < SPRITE_COUNT; i++) {
      const gfx = new Graphics()
      gfx.beginFill(COLORS[i % COLORS.length])
      gfx.drawRoundedRect(-14, -14, 28, 28, 6)
      gfx.endFill()

      // Snap to grid
      gfx.x = Math.floor((Math.random() * (W - 80) + 40) / GRID_SIZE) * GRID_SIZE
      gfx.y = Math.floor((Math.random() * (H - 80) + 40) / GRID_SIZE) * GRID_SIZE

      const speed = 1 + Math.random() * 1.5
      const angle = Math.random() * Math.PI * 2

      sprites.push({
        gfx,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
      })

      app.stage.addChild(gfx)
    }

    // Tick: move sprites, bounce off walls, snap to grid when slow
    const ticker = new Ticker()
    ticker.add(() => {
      for (const s of sprites) {
        s.gfx.x += s.vx
        s.gfx.y += s.vy

        if (s.gfx.x < 14 || s.gfx.x > W - 14) {
          s.vx *= -1
          s.gfx.x = Math.max(14, Math.min(W - 14, s.gfx.x))
        }
        if (s.gfx.y < 14 || s.gfx.y > H - 14) {
          s.vy *= -1
          s.gfx.y = Math.max(14, Math.min(H - 14, s.gfx.y))
        }
      }
    })
    ticker.start()

    return () => {
      ticker.stop()
      ticker.destroy()
      app.destroy(true, { children: true })
    }
  }, [])

  return (
    <div className="workspace-page">
      <div className="page-header">
        <h1>Workspace</h1>
        <p>PixiJS canvas — grid with moving sprites</p>
      </div>
      <div className="canvas-wrapper" ref={containerRef} />
    </div>
  )
}
