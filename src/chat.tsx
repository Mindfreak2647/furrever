import { useEffect, useRef, useState } from 'react'

type Message = { role: 'user' | 'model'; text: string }

const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '')

// "instructions" are sent to the AI but not shown on screen
export function useChat(instructions: string) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)

  async function send(raw: string) {
    const text = raw.trim()
    if (!text || loading) return
    const history: Message[] = [...messages, { role: 'user', text }]
    setMessages(history)
    setLoading(true)
    const answer = (reply: string) => setMessages([...history, { role: 'model', text: reply }])
    const recent = history.slice(-11)
    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ ...recent[0], text: `[${instructions}]\n\n${recent[0].text}` }, ...recent.slice(1)],
        }),
      })
      if (!res.ok) throw new Error()
      answer((await res.json()).reply)
    } catch {
      answer('Sorry, I could not answer. If your pet seems unwell, call a vet.')
    }
    setLoading(false)
  }

  return { messages, loading, send }
}

export function Chat({ chat, greeting, hidden }: { chat: ReturnType<typeof useChat>; greeting: string; hidden: boolean }) {
  const [input, setInput] = useState('')
  const bottom = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chat.messages, chat.loading, hidden])

  function submit() {
    if (chat.loading) return
    chat.send(input)
    setInput('')
  }

  return (
    <main className="chat" style={{ display: hidden ? 'none' : 'flex' }}>
      <div className="messages">
        <div className="bubble model">{greeting}</div>
        {chat.messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role} ${m.text.startsWith('🔴') ? 'alert' : ''}`}>{m.text}</div>
        ))}
        {chat.loading && <div className="bubble model">Thinking…</div>}
        <div ref={bottom} />
      </div>
      <div className="composer">
        <input value={input} placeholder="Type a message" onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()} />
        <button onClick={submit} disabled={!input.trim() || chat.loading}>Send</button>
      </div>
    </main>
  )
}
