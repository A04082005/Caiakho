import { useEffect, useRef, useState } from 'react'
import { Bot, Camera, ChevronDown, Mic, Paperclip, Send, Sparkles, X } from 'lucide-react'
import { sendAssistantMessage } from '../../services/assistantService'
import './ai-chat-widget.css'

const welcomeMessage = {
  id: 'welcome',
  role: 'assistant',
  tool: 'assistant',
  createdAt: Date.now(),
  text: 'Hi, I’m Cora. Ask about your dashboard, dictate an expense, or attach a receipt.',
}

function readHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem('caiakho-assistant-history') || '[]')
    return Array.isArray(saved) && saved.length ? saved : [welcomeMessage]
  } catch {
    return [welcomeMessage]
  }
}

export default function AIChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [mode, setMode] = useState('assistant')
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState(readHistory)
  const [isSending, setIsSending] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [receipt, setReceipt] = useState(null)
  const [notice, setNotice] = useState('')
  const messagesEndRef = useRef(null)
  const recognitionRef = useRef(null)
  const fileInputRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isOpen])

  useEffect(() => {
    try {
      const history = messages.slice(-100)
      localStorage.setItem('caiakho-assistant-history', JSON.stringify(history))
      window.dispatchEvent(new CustomEvent('caiakho:assistant-history-updated', { detail: history }))
    } catch { /* Storage may be disabled. */ }
  }, [messages])

  useEffect(() => () => recognitionRef.current?.stop(), [])

  const handleSend = async (event) => {
    event.preventDefault()
    const text = input.trim()
    if ((!text && !receipt) || isSending) return

    const attachedReceipt = receipt
    const content = receipt ? `${text || 'Please review this receipt.'} [Attachment: ${receipt.name}]` : text
    setMessages((current) => [...current, { id: crypto.randomUUID(), role: 'user', tool: attachedReceipt ? 'receipt' : mode, text: content, createdAt: Date.now() }])
    setInput('')
    setReceipt(null)
    setIsSending(true)
    setNotice('')

    try {
      const reply = await sendAssistantMessage(content, attachedReceipt)
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: 'assistant', tool: 'assistant', text: reply, createdAt: Date.now() }])
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'The assistant service is unavailable right now.')
    } finally {
      setIsSending(false)
    }
  }

  const startVoiceEntry = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) {
      setNotice('Voice entry is not supported in this browser. You can type the expense instead.')
      return
    }

    const recognition = new Recognition()
    recognition.lang = 'en-IN'
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || ''
      setInput((current) => `${current}${current ? ' ' : ''}${transcript}`)
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: 'assistant', tool: 'voice', text: `Voice entry captured: ${transcript}`, createdAt: Date.now() }])
      setNotice('Voice entry added. Review it, then send.')
    }
    recognition.onerror = () => setNotice('I could not capture that. Please try again or type it.')
    recognition.onend = () => setIsListening(false)
    recognitionRef.current = recognition
    setIsListening(true)
    setNotice('Listening…')
    try {
      recognition.start()
    } catch {
      setIsListening(false)
      setNotice('Voice entry could not start. Please try again or type it.')
    }
  }

  const selectReceipt = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setReceipt(file)
    setMode('assistant')
    setMessages((current) => [...current, { id: crypto.randomUUID(), role: 'assistant', tool: 'receipt', text: `Receipt selected: ${file.name}`, createdAt: Date.now() }])
    setNotice('Receipt attached. Add a note and send it for review.')
    event.target.value = ''
  }

  return (
    <div className="ai-chat-widget">
      {isOpen && (
        <section className="ai-chat-panel" aria-label="Cora assistant" aria-live="polite">
          <header className="ai-chat-header">
            <span className="ai-chat-avatar"><Sparkles size={17} /></span>
            <span className="ai-chat-title"><strong>Cora</strong><small>Financial assistant · voice · receipts</small></span>
            <button className="ai-chat-close" type="button" onClick={() => setIsOpen(false)} aria-label="Close assistant"><X size={18} /></button>
          </header>

          <nav className="ai-chat-modes" aria-label="Assistant tools">
            <button type="button" className={mode === 'assistant' ? 'active' : ''} onClick={() => { setMode('assistant'); setNotice('') }}><Bot size={14} />Assistant</button>
            <button type="button" className={mode === 'voice' ? 'active' : ''} onClick={() => { setMode('voice'); setNotice('Say an expense, such as “Lunch, 350 rupees.”') }}><Mic size={14} />Voice entry</button>
            <button type="button" className={mode === 'receipt' ? 'active' : ''} onClick={() => { setMode('receipt'); fileInputRef.current?.click() }}><Camera size={14} />Receipt</button>
          </nav>

          <div className={`ai-chat-messages${mode === 'history' ? ' history' : ''}`} role="log" aria-live="polite">
            {mode === 'history' && <h3 className="ai-chat-history-heading">Recent assistant activity</h3>}
            {messages.map((message, index) => (
              <div className={`ai-chat-row ${message.role}${mode === 'history' ? ' history-item' : ''}`} key={message.id || `${message.role}-${index}`}>
                {message.role === 'assistant' && <span className="ai-chat-message-icon">{message.tool === 'voice' ? <Mic size={13} /> : message.tool === 'receipt' ? <Camera size={13} /> : <Sparkles size={13} />}</span>}
                <p>{message.text}{mode === 'history' && <small>{message.tool || 'assistant'} · {new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(message.createdAt || Date.now())}</small>}</p>
              </div>
            ))}
            {isSending && <div className="ai-chat-status">Checking with your assistant…</div>}
            <div ref={messagesEndRef} />
          </div>

          {(notice || receipt) && (
            <div className="ai-chat-notice" role="status">
              {receipt && <span><Paperclip size={13} />{receipt.name}</span>}
              {notice}
            </div>
          )}

          {mode !== 'history' && <form className="ai-chat-form" onSubmit={handleSend}>
            {mode === 'voice' && (
              <button className={`ai-chat-tool-button${isListening ? ' listening' : ''}`} type="button" onClick={startVoiceEntry} aria-label={isListening ? 'Listening' : 'Start voice entry'}><Mic size={17} /></button>
            )}
            {mode === 'receipt' && (
              <button className="ai-chat-tool-button" type="button" onClick={() => fileInputRef.current?.click()} aria-label="Choose receipt"><Camera size={17} /></button>
            )}
            <input
              ref={fileInputRef}
              className="ai-chat-file-input"
              type="file"
              accept="image/*,application/pdf"
              onChange={selectReceipt}
              aria-label="Choose a receipt image or PDF"
            />
            <label className="ai-chat-input-label">
              <span className="sr-only">Message the assistant</span>
              <input value={input} onChange={(event) => setInput(event.target.value)} placeholder={mode === 'voice' ? 'Your voice entry appears here…' : 'Ask about your dashboard…'} />
            </label>
            <button className="ai-chat-send" type="submit" disabled={isSending || (!input.trim() && !receipt)} aria-label="Send message"><Send size={16} /></button>
          </form>}
          <footer className="ai-chat-footer">Your financial data stays in your Caiakho account.</footer>
        </section>
      )}

      <button className={`ai-chat-fab${isOpen ? ' open' : ''}`} type="button" onClick={() => setIsOpen((open) => !open)} aria-label={isOpen ? 'Close AI assistant' : 'Open AI assistant'} aria-expanded={isOpen}>
        {isOpen ? <ChevronDown size={22} /> : <><Sparkles size={21} /><span className="ai-chat-fab-dot" /></>}
      </button>
    </div>
  )
}
