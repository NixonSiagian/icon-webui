import { create } from 'zustand'
import api from '../api/client'

export interface Agent {
  id: string | number
  name: string
  status: 'active' | 'inactive' | 'pending' | string
}

interface DashboardState {
  agents: Agent[]
  loading: boolean
  error: string | null
  fetchAgents: () => Promise<void>
}

const MOCK_AGENTS: Agent[] = [
  { id: 1, name: 'Agent Alpha', status: 'active' },
  { id: 2, name: 'Agent Beta', status: 'pending' },
  { id: 3, name: 'Agent Gamma', status: 'inactive' },
  { id: 4, name: 'Agent Delta', status: 'active' },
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
