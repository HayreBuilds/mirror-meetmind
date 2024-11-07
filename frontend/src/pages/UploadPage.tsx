import { useState, useRef } from 'react'
import axios from 'axios'
import { Mic, Upload, Loader, CheckCircle } from 'lucide-react'

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [meetingId, setMeetingId] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const upload = async () => {
    if (!file) return
    setLoading(true)
    setDone(false)
    const fd = new FormData()
    fd.append('audio', file)
    fd.append('title', title || `Meeting ${new Date().toLocaleDateString()}`)
    try {
      const res = await axios.post('/api/meetings/upload', fd)
      setMeetingId(res.data.meetingId)
      setDone(true)
    } catch (e: any) { alert(e.response?.data?.error ?? e.message) }
    setLoading(false)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Upload Meeting</h1>
        <p className="text-gray-400">Transcribe with Parakeet-CTC-1.1B — extract action items, decisions, topics</p>
      </div>
      <div className="card space-y-4">
        <div>
          <label className="label">Meeting Title</label>
          <input className="input" placeholder="Q4 Planning · Team Standup · Client Call..." value={title} onChange={e => setTitle(e.target.value)} />
        </div>
        <div
          className="border-2 border-dashed border-gray-700 hover:border-purple-500 rounded-xl p-12 text-center cursor-pointer transition-colors"
          onClick={() => inputRef.current?.click()}
          onDrop={e => { e.preventDefault(); e.dataTransfer.files[0] && setFile(e.dataTransfer.files[0]) }}
          onDragOver={e => e.preventDefault()}
        >
          {file ? (
            <div className="text-center">
              <Mic className="w-10 h-10 text-purple-400 mx-auto mb-3" />
              <div className="text-white font-medium">{file.name}</div>
              <div className="text-xs text-gray-500 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
            </div>
          ) : (
            <div>
              <Upload className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <div className="text-gray-400 font-medium">Drop meeting audio here</div>
              <div className="text-sm text-gray-600 mt-2">MP3, WAV, M4A, OGG · Max 200MB</div>
            </div>
          )}
        </div>
        <input ref={inputRef} type="file" accept="audio/*" className="hidden" onChange={e => e.target.files?.[0] && setFile(e.target.files[0])} />
        <button className="btn-primary w-full py-3 flex items-center justify-center gap-2" onClick={upload} disabled={loading || !file}>
          {loading ? <Loader className="w-5 h-5 animate-spin" /> : <Mic className="w-5 h-5" />}
          {loading ? 'Processing...' : 'Upload & Transcribe'}
        </button>
        {done && (
          <div className="bg-green-900/30 border border-green-800 rounded-lg p-4 flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-400" />
            <div>
              <div className="text-green-400 font-medium">Meeting processing started!</div>
              <div className="text-xs text-gray-400 mt-0.5">ID: {meetingId} — Check the Meetings tab in a moment</div>
            </div>
          </div>
        )}
      </div>
      <div className="card">
        <h3 className="font-semibold text-white mb-3">What gets extracted automatically</h3>
        <div className="grid grid-cols-2 gap-3">
          {['Full transcript with speaker labels', 'Action items with owners & deadlines', 'Key decisions made', 'Main topics discussed', 'PII redaction (GDPR-compliant)', 'Semantic search embeddings'].map(item => (
            <div key={item} className="flex items-center gap-2 text-sm text-gray-300">
              <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
