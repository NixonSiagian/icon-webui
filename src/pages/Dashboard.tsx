import { useEffect, useRef } from 'react'
import { useDashboardStore } from '../store/dashboardStore'
import './Dashboard.css'

const STATUS_COLOR: Record<string, string> = {
  active: '#22c55e',
  idle:   '#f59e0b',
}

const STATUS_ICON: Record<string, string> = {
  active: '●',
  idle:   '◐',
}

const REFRESH_INTERVAL = 3000

export default function Dashboard() {
  const { agents, loading, error, fetchAgents } = useDashboardStore()
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    fetchAgents()
    intervalRef.current = setInterval(fetchAgents, REFRESH_INTERVAL)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [fetchAgents])

  const counts = agents.reduce<Record<string, number>>(
    (acc, a) => ({ ...acc, [a.status]: (acc[a.status] ?? 0) + 1 }),
    {}
  )

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Live overview · auto-refreshes every 3 s</p>
      </div>

      {error && (
        <div className="error-banner">
          ⚠️ API unavailable — showing fallback data
        </div>
      )}

      {/* Summary bar */}
      <div className="summary-bar">
        {['active', 'idle'].map((s) => (
          <div className="summary-item" key={s}>
            <span className="summary-dot" style={{ background: STATUS_COLOR[s] }} />
            <span className="summary-count">{counts[s] ?? 0}</span>
            <span className="summary-label">{s}</span>
          </div>
        ))}
        <div className="summary-item summary-total">
          <span className="summary-count">{agents.length}</span>
          <span className="summary-label">total</span>
        </div>
      </div>

      {loading && agents.length === 0 ? (
        <div className="spinner">Loading…</div>
      ) : (
        <div className="card-grid">
          {agents.map((agent) => {
            const col = STATUS_COLOR[agent.status] ?? '#94a3b8'
            return (
              <div
                className="card"
                key={agent.id}
                style={{ '--accent': col } as React.CSSProperties}
              >
                <div className="card-accent" style={{ background: col }} />
                <div className="card-body">
                  <div className="card-top">
                    <span className="card-name">{agent.name}</span>
                    <span
                      className="badge"
                      style={{
                        background: col + '22',
                        color: col,
                        borderColor: col + '55',
                      }}
                    >
                      <span className="badge-dot">{STATUS_ICON[agent.status] ?? '●'}</span>
                      {agent.status}
                    </span>
                  </div>
                  <div className="card-meta">
                    ID: {agent.id}
                    &nbsp;·&nbsp;
                    pos ({Math.round(agent.position.x * 100)}%,&nbsp;
                    {Math.round(agent.position.y * 100)}%)
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <button className="refresh-btn" onClick={fetchAgents} disabled={loading}>
        ↻ Refresh now
      </button>
    </div>
  )
}
