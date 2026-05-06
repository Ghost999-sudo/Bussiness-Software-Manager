import { useEffect, useRef, useState } from 'react'
import useStore from '../../store/useStore'
import { askAI } from '../../services/aiService'

export default function AIChat() {
  const messages = useStore((s) => s.chatMessages)
  const addMessage = useStore((s) => s.addChatMessage)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async () => {
    const q = input.trim()
    if (!q || loading) return

    setInput('')
    addMessage({ role: 'user', text: q })
    setLoading(true)

    try {
      const data = await askAI(q)
      addMessage({ role: 'ai', text: data.answer })
    } catch (error) {
      const message =
        error.response?.data?.error ||
        'The AI backend is unavailable. Start BusinessManagerAPI and set your OpenAI API key to get live answers.'

      addMessage({ role: 'ai', text: message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card flex flex-col h-full">
      <p className="card-title">AI business assistant</p>

      <div className="flex-1 overflow-y-auto flex flex-col gap-2 mb-3 pr-1 max-h-52">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[85%] px-3 py-2 rounded-xl text-xs leading-relaxed ${
              m.role === 'user'
                ? 'self-end bg-brand-400 text-brand-50 rounded-br-sm'
                : 'self-start bg-gray-50 text-gray-800 border border-gray-100 rounded-bl-sm'
            }`}
          >
            {m.text}
          </div>
        ))}
        {loading && (
          <div className="self-start bg-gray-50 border border-gray-100 text-gray-400 text-xs px-3 py-2 rounded-xl rounded-bl-sm">
            Thinking...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Ask about your business..."
          className="flex-1 text-xs border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-brand-400 transition-colors"
        />
        <button
          onClick={sendMessage}
          disabled={loading}
          className="btn-primary text-xs px-3 py-2 disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </div>
  )
}
