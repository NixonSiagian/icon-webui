import { useState, useRef, useEffect } from 'react'
import { useChatStore } from '../store/chatStore'
import './Chat.css'

export default function Chat() {
  const { messages, loading, sendMessage } = useChatStore()
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    const text = input.trim()
    if (!text || loading) return
    setInput('')
    await sendMessage(text)
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="chat-page">
      <div className="page-header">
        <h1>Chat</h1>
        <p>Send messages to the assistant</p>
      </div>

      <div className="chat-window">
        {messages.length === 0 && (
          <div className="chat-empty">No messages yet. Say something!</div>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className={`bubble ${msg.role}`}>
            <span className="bubble-role">{msg.role === 'user' ? 'You' : 'Assistant'}</span>
            <p className="bubble-text">{msg.text}</p>
          </div>
        ))}
        {loading && (
          <div className="bubble assistant">
            <span className="bubble-role">Assistant</span>
            <p className="bubble-text typing">…</p>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="chat-input-row">
        <textarea
          className="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Type a message… (Enter to send)"
          rows={2}
        />
        <button className="send-btn" onClick={handleSend} disabled={loading || !input.trim()}>
          Send
        </button>
      </div>
    </div>
  )
}
