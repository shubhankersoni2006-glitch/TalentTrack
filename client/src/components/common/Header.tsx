import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Home, ChevronRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function Header() {
  const navigate = useNavigate()
  const location = useLocation()
  const { fullName } = useAuth()

  const pathParts = location.pathname.split('/').filter(Boolean)
  const current = pathParts.length === 0 ? 'Home' : decodeURIComponent(pathParts[pathParts.length - 1]).replace(/-/g, ' ')

  const breadcrumb = [
    { label: 'Home', to: '/' },
    { label: current.charAt(0).toUpperCase() + current.slice(1), to: location.pathname },
  ]

  return (
    <header className="sticky top-0 z-40 w-full">
      <div className="backdrop-blur-sm bg-slate-900/60 border-b border-slate-800">
        <div className="mx-auto flex items-center justify-between h-14 px-4 md:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-2 rounded-full bg-white/3 border border-white/6 text-slate-100 px-3 py-2 hover:bg-white/6 transition"
              aria-label="Home"
            >
              <Home className="h-4 w-4" />
              <span className="hidden sm:inline text-sm font-medium">Home</span>
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center text-sm text-slate-300">{fullName}</div>
            <Link to="/profile" className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 hover:bg-white/6 transition">{(fullName ?? 'U').charAt(0)}</Link>
          </div>
        </div>

        <nav className="px-4 md:px-6 py-2 text-xs text-slate-400">
          <ol className="flex items-center gap-2">
            {breadcrumb.map((b, i) => (
              <li key={b.label} className="flex items-center gap-2">
                {i > 0 && <ChevronRight className="h-3 w-3 text-slate-500" />}
                {i === 0 ? (
                  <Link to={b.to} className="text-slate-400 hover:text-slate-200">{b.label}</Link>
                ) : (
                  <span className="text-slate-300">{b.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </header>
  )
}
