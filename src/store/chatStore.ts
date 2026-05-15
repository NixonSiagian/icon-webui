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

    // Build history in OpenAI format
    const history = get().messages.map((m) => ({
      role: m.role,
      content: m.text,
    }))

    try {
      const res = await api.post<{
        choices: { message: { content: string } }[]
      }>('/v1/chat/completions', {
        model: 'gpt-3.5-turbo',
        messages: [...history, { role: 'user', content: text }],
      })

      const content =
        res.data.choices?.[0]?.message?.content ?? '(no response)'

      const botMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: content,
        timestamp: Date.now(),
      }
      set((s) => ({ messages: [...s.messages, botMsg] }))
    } catch {
      const fallback: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: '⚠️ Could not reach the API. Please check your connection.',
        timestamp: Date.now(),
      }
      set((s) => ({ messages: [...s.messages, fallback] }))
    } finally {
      set({ loading: false })
    }
  },
}))
