import { create } from 'zustand'
import api from '../api/client'

export interface ListItem {
  id: number
  name: string
  status: 'active' | 'inactive' | 'pending'
  updated: string
}

interface DashboardState {
  items: ListItem[]
  loading: boolean
  error: string | null
  fetchItems: () => Promise<void>
}

// Fallback mock data when API is unavailable
const MOCK_ITEMS: ListItem[] = [
  { id: 1, name: 'Project Alpha', status: 'active', updated: '2026-05-15' },
  { id: 2, name: 'Project Beta', status: 'pending', updated: '2026-05-14' },
  { id: 3, name: 'Project Gamma', status: 'inactive', updated: '2026-05-10' },
  { id: 4, name: 'Project Delta', status: 'active', updated: '2026-05-13' },
]

export const useDashboardStore = create<DashboardState>((set) => ({
  items: [],
  loading: false,
  error: null,

  fetchItems: async () => {
    set({ loading: true, error: null })
    try {
      const res = await api.get<ListItem[]>('/items')
      set({ items: res.data })
    } catch {
      // Use mock data when API is unreachable
      set({ items: MOCK_ITEMS })
    } finally {
      set({ loading: false })
    }
  },
}))
