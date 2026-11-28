import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { getMySkillProfiles } from '../../api/skillProfiles'
import type { SkillProfileResponse } from '../../api/skillProfiles'

function SkillDashboard() {
  const [profiles, setProfiles] = useState<SkillProfileResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getMySkillProfiles()
      setProfiles(data)
    } catch {
      setError('Unable to load skill profile. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-400">
        Loading your skill profile...
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
        <div className="rounded-3xl border border-red-500/30 bg-red-500/10 px-6 py-5 text-red-200">
          {error}
        </div>
      </div>
    )
  }

  const chartData = profiles.map((p) => ({
    name: p.skillName,
    score: Math.round(p.proficiencyScore),
  }))

  const strongest = profiles.length > 0
    ? profiles.reduce((a, b) => (a.proficiencyScore > b.proficiencyScore ? a : b))
    : null

  const weakest = profiles.length > 0
    ? profiles.reduce((a, b) => (a.proficiencyScore < b.proficiencyScore ? a : b))
    : null

  return (
    <div className="min-h-screen bg-slate-900">
      <nav className="border-b border-slate-800 bg-slate-950/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/trainee/dashboard')}
            className="text-slate-400 hover:text-white transition-colors"
          >
            ← Back
          </button>
          <h1 className="text-lg font-semibold text-white">Your Skill Profile</h1>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-10">
        {profiles.length === 0 ? (
          <div className="text-center py-16 bg-slate-800/50 rounded-2xl border border-dashed border-slate-700">
            <p className="text-slate-400">Take an assessment to start building your skill profile.</p>
          </div>
        ) : (
          <>
            <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 mb-8">
              <h2 className="text-lg font-semibold text-white mb-4">Proficiency by Skill</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                    labelStyle={{ color: '#e2e8f0' }}
                    itemStyle={{ color: '#34d399' }}
                  />
                  <Bar dataKey="score" fill="#34d399" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {strongest && (
                <div className="bg-slate-800 rounded-2xl p-5 border border-slate-700">
                  <p className="text-slate-400 text-sm mb-1">Strongest Skill</p>
                  <p className="text-xl font-bold text-emerald-400">
                    {strongest.skillName} ({Math.round(strongest.proficiencyScore)}%)
                  </p>
                </div>
              )}
              {weakest && (
                <div className="bg-slate-800 rounded-2xl p-5 border border-slate-700">
                  <p className="text-slate-400 text-sm mb-1">Consider Reviewing</p>
                  <p className="text-xl font-bold text-amber-400">
                    {weakest.skillName} ({Math.round(weakest.proficiencyScore)}%)
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default SkillDashboard
