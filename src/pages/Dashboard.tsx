import { useEffect } from 'react'
import { useDashboardStore } from '../store/dashboardStore'
import './Dashboard.css'

const statusColor: Record<string, string> = {
  active: '#22c55e',
  inactive: '#64748b',
  pending: '#f59e0b',
}

export default function Dashboard() {
  const { items, loading, fetchItems } = useDashboardStore()

  useEffect(() => {
    fetchItems()
  }, [fetchItems])

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Overview of all projects</p>
      </div>

      {loading ? (
        <div className="spinner">Loading…</div>
      ) : (
        <div className="card-grid">
          {items.map((item) => (
            <div className="card" key={item.id}>
              <div className="card-top">
                <span className="card-name">{item.name}</span>
                <span
                  className="badge"
                  style={{ background: statusColor[item.status] + '22', color: statusColor[item.status] }}
                >
                  {item.status}
                </span>
              </div>
              <div className="card-meta">Last updated: {item.updated}</div>
            </div>
          ))}
        </div>
      )}

      <button className="refresh-btn" onClick={fetchItems} disabled={loading}>
        ↻ Refresh
      </button>
    </div>
  )
}
