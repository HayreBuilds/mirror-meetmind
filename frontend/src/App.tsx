import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { Mic, List, Search } from 'lucide-react'
import UploadPage from './pages/UploadPage'
import MeetingsPage from './pages/MeetingsPage'
import SearchPage from './pages/SearchPage'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                <Mic className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold text-white">MeetMind</span>
                <span className="text-xs text-gray-500 block -mt-1">AI Meeting Intelligence</span>
              </div>
            </div>
            <nav className="flex gap-1">
              {[
                { to: '/', label: 'Upload', icon: Mic },
                { to: '/meetings', label: 'Meetings', icon: List },
                { to: '/search', label: 'Search', icon: Search },
              ].map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} end={to === '/'}
                  className={({ isActive }) => `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}>
                  <Icon className="w-4 h-4" />{label}
                </NavLink>
              ))}
            </nav>
          </div>
        </header>
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<UploadPage />} />
            <Route path="/meetings" element={<MeetingsPage />} />
            <Route path="/search" element={<SearchPage />} />
          </Routes>
        </main>
        <footer className="border-t border-gray-800 py-4 text-center text-xs text-gray-600">
          MeetMind — Parakeet-CTC-1.1B + Nemotron-Nano · Meeting Intelligence
        </footer>
      </div>
    </BrowserRouter>
  )
}
