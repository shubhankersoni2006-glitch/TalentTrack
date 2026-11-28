import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { ProfilePictureControl } from '../components/common/ProfilePictureControl'
import { getMyProfile } from '../api/profile'
import { useAuth } from '../context/AuthContext'
 

function Profile() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [mobile, setMobile] = useState('')
  const [roleVal, setRoleVal] = useState('')

  const { role } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true)
        const p = await getMyProfile()
        setFullName(p.fullName)
        setEmail(p.email)
        setMobile(p.mobile ?? '')
        setRoleVal(p.role)
      } catch {
        setError('Unable to load your profile. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

  useEffect(() => {
    if (!notification) return
    const t = window.setTimeout(() => setNotification(null), 3500)
    return () => window.clearTimeout(t)
  }, [notification])

  const dashboardPath = role === 'Trainee' ? '/trainee/dashboard' : '/trainer/dashboard'

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setNotification({ type: 'success', message: 'Profile updated (client-side).' })
    } catch {
      setNotification({ type: 'error', message: 'Unable to update profile.' })
    }
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-400">Account</p>
            <h1 className="text-3xl font-semibold text-white">Profile Settings</h1>
          </div>
          <button
            type="button"
            onClick={() => navigate(dashboardPath)}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-slate-300 hover:border-emerald-500 hover:text-emerald-300 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to dashboard
          </button>
        </div>

        {notification && (
          <div className={`mb-6 rounded-3xl border px-4 py-3 text-sm ${notification.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300' : 'border-red-500/30 bg-red-500/10 text-red-300'}`}>
            {notification.message}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <div className="rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-xl shadow-slate-950/20">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 overflow-hidden rounded-3xl bg-slate-800 ring-1 ring-slate-700">
                <ProfilePictureControl />
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Profile image</p>
                <p className="mt-2 text-white">Your avatar is shown across the dashboard and classroom.</p>
              </div>
            </div>

            <div className="mt-8 space-y-4 rounded-3xl bg-slate-950/70 p-4">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Name</p>
                <p className="mt-2 text-white">{fullName}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Role</p>
                <p className="mt-2 text-white">{roleVal}</p>
              </div>
            </div>
          </div>

          <section className="space-y-6">
            {error && <p className="rounded-3xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

            {loading ? (
              <p className="text-slate-400">Loading profile...</p>
            ) : (
              <form onSubmit={handleUpdate} className="space-y-5 rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-xl shadow-slate-950/20">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Full name</label>
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Email</label>
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Mobile</label>
                  <input
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Role</label>
                  <input
                    value={roleVal}
                    readOnly
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white opacity-80"
                  />
                </div>
                <div className="pt-4 border-t border-slate-700">
                  <button type="submit" className="rounded-2xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400">
                    Save changes
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}

export default Profile
