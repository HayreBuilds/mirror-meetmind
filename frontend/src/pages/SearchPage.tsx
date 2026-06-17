import { useState } from 'react'
import axios from 'axios'
import { Search, Loader, MessageSquare } from 'lucide-react'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const search = async () => {
    if (!query.trim()) return
    setLoading(true)
    try {
      const res = await axios.post('/api/search', { query })
      setResult(res.data)
    } catch (e: any) { alert(e.response?.data?.error ?? e.message) }
    setLoading(false)
  }

  const suggestions = ["What did we decide about the Q4 budget?", "Who owns the marketing deliverables?", "When is the product launch deadline?", "What were the blockers from last week?"]

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Search Meetings</h1>
        <p className="text-gray-400">Ask anything about your meeting history in plain English</p>
      </div>
      <div className="card">
        <div className="flex gap-3">
          <input className="input flex-1 text-lg" placeholder="What did we decide about...?" value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && search()} />
          <button className="btn-primary px-6 flex items-center gap-2" onClick={search} disabled={loading || !query.trim()}>
            {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Search
          </button>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          {suggestions.map(s => (
            <button key={s} onClick={() => setQuery(s)} className="text-xs text-gray-500 hover:text-gray-300 bg-gray-800 hover:bg-gray-700 rounded-full px-3 py-1 transition-colors">{s}</button>
          ))}
        </div>
      </div>
      {result && (
        <div className="card">
          <div className="flex items-start gap-3">
            <MessageSquare className="w-5 h-5 text-purple-400 mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-xs text-gray-500 mb-2">Answer from {result.meetingsSearched} meetings</div>
              <div className="text-gray-200 leading-relaxed whitespace-pre-wrap">{result.answer}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
