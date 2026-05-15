import { useEffect, useRef } from 'react'
import { useDashboardStore } from '../store/dashboardStore'
import './Dashboard.css'

const statusColor: Record<string, string> = {
  active: '#22c55e',
  inactive: '#64748b',
  pending: '#f59e0b',
}

const REFRESH_INTERVAL = 3000

export default function Dashboard() {
  const { agents, loading, error, fetchAgents } = useDashboardStore()
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    fetchAgents()
    intervalRef.current = setInterval(fetchAgents, REFRESH_INTERVAL)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [fetchAgents])

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Live overview of all agents · auto-refreshes every 3s</p>
      </div>

      {error && (
        <div className="error-banner">
          ⚠️ API unavailable — showing fallback data ({error})
        </div>
      )}

      {loading && agents.length === 0 ? (
        <div className="spinner">Loading…</div>
      ) : (
        <div className="card-grid">
          {agents.map((agent) => (
            <div className="card" key={agent.id}>
              <div className="card-top">
                <span className="card-name">{agent.name}</span>
                <span
                  className="badge"
                  style={{
                    background:
                      (statusColor[agent.status] ?? '#94a3b8') + '22',
                    color: statusColor[agent.status] ?? '#94a3b8',
                  }}
                >
                  {agent.status}
                </span>
              </div>
              <div className="card-meta">ID: {agent.id}</div>
            </div>
          ))}
        </div>
      )}

      <button
        className="refresh-btn"
        onClick={fetchAgents}
        disabled={loading}
      >
        ↻ Refresh now
      </button>
    </div>
  )
}
