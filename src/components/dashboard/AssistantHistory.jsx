import { useEffect, useState } from 'react'
import { Bot, Camera, Mic, Sparkles } from 'lucide-react'

function loadHistory() {
  try {
    const history = JSON.parse(localStorage.getItem('caiakho-assistant-history') || '[]')
    return Array.isArray(history) ? history : []
  } catch {
    return []
  }
}

const toolIcons = { assistant: Bot, voice: Mic, receipt: Camera }

export default function AssistantHistory() {
  const [history, setHistory] = useState(loadHistory)

  useEffect(() => {
    const updateHistory = (event) => setHistory(Array.isArray(event.detail) ? event.detail : loadHistory())
    window.addEventListener('caiakho:assistant-history-updated', updateHistory)
    return () => window.removeEventListener('caiakho:assistant-history-updated', updateHistory)
  }, [])

  return (
    <section className="assistant-history-card" id="assistant-history" aria-labelledby="assistant-history-title">
      <header>
        <div>
          <small><Sparkles size={13} /> ASSISTANT TOOLS</small>
          <h2 id="assistant-history-title">Recent activity</h2>
          <p>Cora chats, voice entries, and receipt activity.</p>
        </div>
        <span>{history.length} saved</span>
      </header>
      {history.length === 0 ? (
        <p className="assistant-history-empty">Your assistant activity will appear here.</p>
      ) : (
        <div className="assistant-history-list">
          {[...history].reverse().map((item, index) => {
            const Icon = toolIcons[item.tool] || Bot
            const timestamp = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(item.createdAt || Date.now())
            return (
              <article className="assistant-history-item" key={item.id || `${item.createdAt}-${index}`}>
                <span><Icon size={16} /></span>
                <div><strong>{item.role === 'user' ? 'You' : item.tool === 'voice' ? 'Voice entry' : item.tool === 'receipt' ? 'Receipt scanner' : 'Cora'}</strong><p>{item.text}</p></div>
                <time>{timestamp}</time>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
