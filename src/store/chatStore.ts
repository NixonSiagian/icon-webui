import { create } from 'zustand'
import api from '../api/client'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  text: string
  timestamp: number
}

interface ChatState {
  messages: Message[]
  loading: boolean
  sendMessage: (text: string) => Promise<void>
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  loading: false,

  sendMessage: async (text: string) => {
    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      text,
      timestamp: Date.now(),
    }

    set((s) => ({ messages: [...s.messages, userMsg], loading: true }))

    try {
      const res = await api.post<{ reply: string }>('/chat', { message: text })
      const botMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: res.data.reply,
        timestamp: Date.now(),
      }
      set((s) => ({ messages: [...s.messages, botMsg] }))
    } catch {
      // Fallback echo when API is unavailable
      const fallback: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: `Echo: ${text}`,
        timestamp: Date.now(),
      }
      set((s) => ({ messages: [...s.messages, fallback] }))
    } finally {
      set({ loading: false })
    }
  },
}))
