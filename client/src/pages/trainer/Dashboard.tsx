import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, BookOpen, Layers, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react'
import { AxiosError } from 'axios'
import { getAllCourses, createCourse } from '../../api/courses'
import { useAuth } from '../../context/AuthContext'
import { DashboardCard, ProgressCard } from '../../components/common'
import type { CourseResponse } from '../../types'

function Dashboard() {
  const [courses, setCourses] = useState<CourseResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const { fullName } = useAuth()
  const navigate = useNavigate()

  const loadCourses = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getAllCourses()
      setCourses(data)
    } catch (err) {
      const errorMessage = err instanceof AxiosError && err.response?.data?.message
        ? err.response.data.message
        : 'Failed to load courses. Please sign in again or refresh the page.'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    queueMicrotask(() => {
      void loadCourses()
    })
  }, [])

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message })
    window.setTimeout(() => setNotification(null), 4000)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreating(true)
    setError('')
    try {
      await createCourse({ title, description })
      setTitle('')
      setDescription('')
      setShowCreateForm(false)
      showNotification('success', 'Course created successfully.')
      await loadCourses()
    } catch (err) {
      const errorMessage = err instanceof AxiosError && err.response?.data?.message
        ? err.response.data.message
        : 'Failed to create course. Please check your input and try again.'
      setError(errorMessage)
      showNotification('error', errorMessage)
    } finally {
      setCreating(false)
    }
  }

  const totalModules = courses.reduce((count, course) => count + course.moduleCount, 0)

  if (loading) {
    return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-400">Loading dashboard...</div>
  }

  return (
    <div className="w-full">
      {notification && (
        <div className={`mb-6 rounded-3xl border px-4 py-3 text-sm ${notification.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200' : 'border-red-500/30 bg-red-500/10 text-red-200'}`}>
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? <CheckCircle2 className="h-4 w-4 text-emerald-300" /> : <AlertCircle className="h-4 w-4 text-red-300" />}
            <span>{notification.message}</span>
          </div>
        </div>
      )}
      <div className="mb-8 space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Trainer dashboard</p>
            <h2 className="text-4xl font-bold text-white">Welcome back, {fullName ?? 'Trainer'}</h2>
            <p className="mt-2 text-slate-400">Create courses, review modules, and track learner feedback from one polished workspace.</p>
          </div>

          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="inline-flex items-center gap-2 rounded-3xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            <Plus className="w-4 h-4" />
            New Course
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <DashboardCard title="Courses" value={courses.length.toString()} subtitle="Active training paths" icon={BookOpen} accent="emerald" />
          <DashboardCard title="Modules" value={totalModules.toString()} subtitle="Total course modules" icon={Layers} accent="sky" />
          <DashboardCard title="Feedback" value="Live" subtitle="Learner sentiment" icon={Sparkles} accent="rose" />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <ProgressCard label="Course completion" progress={62} color="emerald" />
          <ProgressCard label="Assessment readiness" progress={77} color="sky" />
        </div>
      </div>

      {error && (
        <div className="rounded-3xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300 mb-6">
          {error}
        </div>
      )}

      {showCreateForm && (
        <motion.form
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          onSubmit={handleCreate}
          className="rounded-3xl border border-slate-700 bg-slate-800 p-6 shadow-xl shadow-slate-950/20 mb-8"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Create New Course</h3>
          <div className="mb-4">
            <label className="block text-slate-300 text-sm font-medium mb-2">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              placeholder="Introduction to SQL"
            />
          </div>
          <div className="mb-5">
            <label className="block text-slate-300 text-sm font-medium mb-2">Description</label>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none resize-none"
              placeholder="Learn the fundamentals of relational databases..."
            />
          </div>
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center justify-center rounded-3xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
          >
            {creating ? 'Creating...' : 'Create Course'}
          </button>
        </motion.form>
      )}

      {courses.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-900 p-12 text-center text-slate-400">
          <BookOpen className="mx-auto mb-4 h-10 w-10 text-emerald-400" />
          <p>No courses available yet. Start by creating a new course to energize your training portfolio.</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course, i) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              onClick={() => navigate(`/trainer/courses/${course.id}`)}
              className="cursor-pointer rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-xl shadow-slate-950/20 transition hover:border-emerald-500/40 hover:bg-slate-950"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-3xl bg-emerald-500/10 text-emerald-400">
                <BookOpen className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">{course.title}</h3>
              <p className="text-slate-400 text-sm mb-5 line-clamp-2">{course.description}</p>
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em] text-slate-500">
                <span>{course.moduleCount} module{course.moduleCount !== 1 ? 's' : ''}</span>
                <span>{course.createdByName}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Dashboard
