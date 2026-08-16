import { useState } from 'react'
import { Brain, Send, Loader2, MessageSquare } from 'lucide-react'

interface Message { role: 'user' | 'assistant'; content: string; timestamp: Date }

const EXAMPLE_QUESTIONS = [
  'Why did retention fall this week?',
  'Which feature is growing fastest?',
  'Which career has the highest roadmap completion?',
  'How much are we spending on AI?',
  'Which acquisition source produces the best retained users?',
  'What changed compared to last month?',
  'Which opportunities are getting the most clicks?',
  'What should we focus on improving?',
]

export default function AskKalamAnalyticsPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Hello! I'm **Ask Kalam Analytics** — your AI-powered analytics assistant.\n\nI can answer questions about user growth, retention, feature adoption, AI costs, and more — all grounded in your actual Kalam Spark analytics data.\n\n**Note:** I'm currently in setup mode. Once your Supabase analytics database has data and an AI provider is configured (see \`.env.example\`), I'll answer questions using real metrics.\n\nTry asking one of the example questions below.`,
      timestamp: new Date(),
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSend(question?: string) {
    const q = question ?? input.trim()
    if (!q) return
    setInput('')
    const userMsg: Message = { role: 'user', content: q, timestamp: new Date() }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    // Placeholder response — replace with actual AI API call
    await new Promise(resolve => setTimeout(resolve, 800))
    const response: Message = {
      role: 'assistant',
      content: `**Answer:** I don't have live analytics data yet to answer "${q}" accurately.\n\n**To enable Ask Kalam Analytics:**\n1. Configure an AI provider in \`.env.local\` (AI_PROVIDER, AI_API_KEY)\n2. Run the SQL migration to create analytics tables\n3. Start ingesting events from Kalam Spark\n\n**Evidence:** No data available\n**Sample size:** 0 events\n**Caveat:** This is a placeholder response. Real answers will include measured facts, correlated metrics, and clearly labeled hypotheses.\n\n*I will never present correlation as causation.*`,
      timestamp: new Date(),
    }
    setMessages(prev => [...prev, response])
    setLoading(false)
  }

  return (
    <div className="h-full flex flex-col max-h-[calc(100vh-8rem)] animate-fade-in">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Brain size={24} className="text-brand-400" />
          Ask Kalam Analytics
        </h1>
        <p className="text-slate-400 text-sm mt-1">Ask questions about your analytics in plain English. Answers are grounded in real data.</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 min-h-0">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
              msg.role === 'user' ? 'bg-brand-600' : 'bg-gradient-brand'
            }`}>
              {msg.role === 'user' ? <MessageSquare size={14} className="text-white" /> : <Brain size={14} className="text-white" />}
            </div>
            <div className={`max-w-2xl rounded-xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-brand-600/20 border border-brand-500/30 text-white'
                : 'glass-card text-slate-300'
            }`}>
              {msg.content.split('\n').map((line, j) => (
                <p key={j} className={line.startsWith('**') ? 'font-semibold text-white mb-1' : 'mb-0.5'}>
                  {line.replace(/\*\*/g, '')}
                </p>
              ))}
              <p className="text-[10px] text-slate-600 mt-2">{msg.timestamp.toLocaleTimeString()}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-brand flex items-center justify-center flex-shrink-0">
              <Brain size={14} className="text-white" />
            </div>
            <div className="glass-card px-4 py-3 flex items-center gap-2 text-slate-400 text-sm">
              <Loader2 size={14} className="animate-spin" />
              Analyzing your data…
            </div>
          </div>
        )}
      </div>

      {/* Example questions */}
      <div className="mb-3 flex flex-wrap gap-2">
        {EXAMPLE_QUESTIONS.slice(0, 4).map(q => (
          <button
            key={q}
            onClick={() => { void handleSend(q) }}
            className="text-xs px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.10] text-slate-400 hover:text-slate-200 border border-white/[0.08] transition-all duration-150"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="flex gap-3">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void handleSend() }}}
          placeholder="Ask anything about your analytics…"
          className="input-field flex-1"
          disabled={loading}
        />
        <button
          onClick={() => { void handleSend() }}
          disabled={loading || !input.trim()}
          className="btn-primary flex items-center gap-2 flex-shrink-0"
        >
          <Send size={14} />
          Ask
        </button>
      </div>

      <p className="text-[10px] text-slate-600 mt-2 text-center">
        Answers will include: fact • correlation • hypothesis • recommendation — clearly labeled.
        AI never presents correlation as causation.
      </p>
    </div>
  )
}
