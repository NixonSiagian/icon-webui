import { create } from 'zustand'
import api from '../api/client'

export interface Agent {
  id: string | number
  name: string
  status: 'active' | 'idle' | string
  position: { x: number; y: number }
}

interface DashboardState {
  agents: Agent[]
  loading: boolean
  error: string | null
  fetchAgents: () => Promise<void>
}

const MOCK_AGENTS: Agent[] = [
  { id: 1, name: 'Agent Alpha',   status: 'active', position: { x: 0.15, y: 0.20 } },
  { id: 2, name: 'Agent Beta',    status: 'idle',   position: { x: 0.38, y: 0.20 } },
  { id: 3, name: 'Agent Gamma',   status: 'active', position: { x: 0.62, y: 0.20 } },
  { id: 4, name: 'Agent Delta',   status: 'idle',   position: { x: 0.15, y: 0.58 } },
  { id: 5, name: 'Agent Epsilon', status: 'active', position: { x: 0.38, y: 0.58 } },
  { id: 6, name: 'Agent Zeta',    status: 'idle',   position: { x: 0.62, y: 0.58 } },
]

export const useDashboardStore = create<DashboardState>((set) => ({
  agents: [],
  loading: false,
  error: null,

  fetchAgents: async () => {
    set({ loading: true, error: null })
    try {
      const res = await api.get<Agent[]>('/agents')
      set({ agents: res.data, error: null })
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to fetch agents'
      set({ agents: MOCK_AGENTS, error: message })
    } finally {
      set({ loading: false })
    }
  },
}))
