import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Activity,
  Award,
  Bell,
  BookOpen,
  Briefcase,
  Home,
  LayoutGrid,
  Layers,
  LogOut,
  Settings,
  Sparkles,
  User,
  Users,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { ProfilePictureControl } from './ProfilePictureControl'

const traineeLinks = [
  { label: 'Dashboard', to: '/trainee/dashboard', icon: Home },
  { label: 'Browse Courses', to: '/trainee/browse-courses', icon: BookOpen },
  { label: 'My Courses', to: '/trainee/my-courses', icon: LayoutGrid },
  { label: 'Assessments', to: '/trainee/assessments', icon: Briefcase },
  { label: 'Certificates', to: '/trainee/certificates', icon: Award },
  { label: 'Performance', to: '/trainee/dashboard', icon: Activity },
  { label: 'Skills', to: '/trainee/skills', icon: Layers },
  { label: 'Leaderboard', to: '/trainee/leaderboard', icon: Sparkles },
  { label: 'Notifications', to: '/trainee/notifications', icon: Bell },
  { label: 'My Profile', to: '/profile', icon: User },
  { label: 'Settings', to: '/profile', icon: Settings },
]

const trainerLinks = [
  { label: 'Dashboard', to: '/trainer/dashboard', icon: Home },
  { label: 'Manage Courses', to: '/trainer/manage-courses', icon: BookOpen },
  { label: 'Students', to: '/trainer/students', icon: Users },
  { label: 'Assessments', to: '/trainer/assessments', icon: Briefcase },
  { label: 'Performance', to: '/trainer/performance', icon: Activity },
  { label: 'Ratings & Feedback', to: '/trainer/ratings-feedback', icon: Sparkles },
  { label: 'Notifications', to: '/trainer/notifications', icon: Bell },
  { label: 'Profile', to: '/profile', icon: User },
  { label: 'Settings', to: '/profile', icon: Settings },
]

export default function Sidebar() {
  const { pathname } = useLocation()
  const { fullName, role, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  const links = useMemo(() => {
    if (role === 'Trainer' || role === 'Admin') return trainerLinks
    return traineeLinks
  }, [role])

  const activePath = pathname

  return (
    <>
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="fixed left-4 top-4 z-50 rounded-2xl bg-slate-900/90 p-3 text-slate-100 shadow-lg shadow-slate-950/40 ring-1 ring-slate-700 backdrop-blur transition hover:bg-slate-800"
        >
          <LayoutGrid className="h-5 w-5" />
        </button>
      </div>

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-800 bg-slate-950 text-slate-100 transition-transform duration-300 w-[260px] ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
        <div className="flex h-full flex-col px-5 py-6">
          <div className="flex items-center justify-between gap-4 pb-6">
            <div>
              <div className="flex items-center gap-2">
                <div className="rounded-2xl bg-emerald-500/20 p-2 text-emerald-300">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">MyTalentTrack</p>
                  <p className="text-xs text-slate-500">Learning made modern</p>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="lg:hidden rounded-xl bg-slate-900/90 p-2 text-slate-400 hover:text-white"
              aria-label="Close sidebar"
            >
              ✕
            </button>
          </div>

          <div className="rounded-[32px] border border-slate-800 bg-slate-900/80 p-5 shadow-xl shadow-slate-950/20">
            <div className="flex items-center gap-3">
              <ProfilePictureControl />
              <div>
                <p className="text-sm font-semibold text-white">{fullName ?? 'Player One'}</p>
                <p className="text-xs text-slate-500">{role ?? 'Trainee'}</p>
              </div>
            </div>
            <div className="mt-5 space-y-2 rounded-3xl bg-slate-950 p-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>XP</span>
                <span>1.2k</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full w-3/4 rounded-full bg-emerald-400" />
              </div>
              <div className="text-xs text-slate-500">Level 14</div>
            </div>
          </div>

          <nav className="mt-8 flex-1 overflow-y-auto pr-1">
            <div className="space-y-1">
              {links.map((link) => {
                const Icon = link.icon
                const isActive = activePath === link.to
                return (
                  <Link
                    key={link.label}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className={`group flex items-center gap-3 rounded-3xl px-4 py-3 text-sm font-medium transition ${
                      isActive ? 'bg-emerald-500/15 text-emerald-300 shadow-sm shadow-emerald-500/10' : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? 'text-emerald-300' : 'text-slate-500 group-hover:text-emerald-300'}`} />
                    {link.label}
                  </Link>
                )
              })}
            </div>
          </nav>

          <div className="mt-6 space-y-3 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={logout}
              className="flex w-full items-center gap-3 rounded-3xl bg-slate-900 px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/60 lg:hidden"
          aria-label="Close sidebar overlay"
        />
      )}
    </>
  )
}
