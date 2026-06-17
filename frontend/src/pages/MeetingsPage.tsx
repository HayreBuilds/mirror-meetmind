import { useState, useEffect } from 'react'
import axios from 'axios'
import { Mic, ChevronDown, CheckSquare, Lightbulb, Tag } from 'lucide-react'

export default function MeetingsPage() {
  const [meetings, setMeetings] = useState<any[]>([])
  const [selected, setSelected] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get('/api/meetings').then(r => { setMeetings(r.data.meetings ?? []); setLoading(false) })
  }, [])

  const loadMeeting = async (id: string) => {
    const r = await axios.get(`/api/meetings/${id}`)
    setSelected(r.data)
  }

  const parseJson = (v: any) => { try { return Array.isArray(v) ? v : JSON.parse(v ?? '[]') } catch { return [] } }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Meeting History</h1>
      <div className="grid grid-cols-5 gap-6">
        <div className="col-span-2 space-y-2">
          {loading && <div className="text-gray-400 text-center py-8">Loading meetings...</div>}
          {!loading && meetings.length === 0 && <div className="card text-center py-8 text-gray-500">No meetings yet. Upload one!</div>}
          {meetings.map((m: any) => (
            <div key={m.id} className={`card cursor-pointer hover:border-purple-600 transition-colors ${selected?.id === m.id ? 'border-purple-600' : ''}`} onClick={() => loadMeeting(m.id)}>
              <div className="flex items-start gap-3">
                <Mic className="w-5 h-5 text-purple-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-white font-medium truncate">{m.title}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{new Date(m.created_at).toLocaleDateString()}</div>
                  {m.summary && <div className="text-xs text-gray-400 mt-1 line-clamp-2">{m.summary}</div>}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="col-span-3">
          {selected ? (
            <div className="space-y-4">
              <div className="card">
                <h2 className="text-xl font-bold text-white mb-2">{selected.title}</h2>
                <p className="text-gray-300 text-sm">{selected.summary}</p>
              </div>
              {parseJson(selected.action_items).length > 0 && (
                <div className="card">
                  <h3 className="flex items-center gap-2 font-semibold text-white mb-3"><CheckSquare className="w-4 h-4 text-blue-400" />Action Items</h3>
                  <div className="space-y-2">
                    {parseJson(selected.action_items).map((a: any, i: number) => (
                      <div key={i} className="flex gap-3 bg-gray-800 rounded-lg p-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 flex-shrink-0" />
                        <div className="flex-1">
                          <div className="text-sm text-gray-200">{a.task ?? a}</div>
                          {a.owner && <div className="text-xs text-gray-500 mt-0.5">Owner: {a.owner} · Due: {a.deadline}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {parseJson(selected.decisions).length > 0 && (
                <div className="card">
                  <h3 className="flex items-center gap-2 font-semibold text-white mb-3"><Lightbulb className="w-4 h-4 text-yellow-400" />Decisions</h3>
                  <div className="space-y-2">
                    {parseJson(selected.decisions).map((d: string, i: number) => (
                      <div key={i} className="text-sm text-gray-300 flex gap-2"><span className="text-yellow-400">•</span>{d}</div>
                    ))}
                  </div>
                </div>
              )}
              {selected.transcript && (
                <details className="card">
                  <summary className="cursor-pointer text-sm font-medium text-gray-400 hover:text-white">Full Transcript</summary>
                  <div className="mt-3 text-xs text-gray-400 whitespace-pre-wrap leading-relaxed max-h-64 overflow-auto">{selected.transcript}</div>
                </details>
              )}
            </div>
          ) : (
            <div className="card flex items-center justify-center py-20">
              <div className="text-center text-gray-500">Select a meeting to view details</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
