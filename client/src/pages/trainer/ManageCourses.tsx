import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, Trash2, Layers, ArrowRight, Plus } from 'lucide-react'
import { getAllCourses, deleteCourse } from '../../api/courses'
import { createModule } from '../../api/modules'
import type { CourseResponse } from '../../types'

export default function ManageCourses() {
  const [courses, setCourses] = useState<CourseResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [addingModuleFor, setAddingModuleFor] = useState<string | null>(null)
  const [moduleTitles, setModuleTitles] = useState<Record<string, string>>({})

  const setModuleTitle = (courseId: string, value: string) => {
    setModuleTitles((current) => ({ ...current, [courseId]: value }))
  }

  const loadCourses = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getAllCourses()
      setCourses(data)
    } catch {
      setError('Unable to load courses. Please refresh the page.')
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

  const handleDeleteCourse = async (courseId: string) => {
    if (!window.confirm('Delete this course? This action cannot be undone.')) {
      return
    }

    try {
      await deleteCourse(courseId)
      showNotification('success', 'Course deleted successfully.')
      await loadCourses()
    } catch {
      showNotification('error', 'Could not delete the course. Please try again.')
    }
  }

  const handleAddModule = async (courseId: string) => {
    const title = moduleTitles[courseId]?.trim()
    if (!title) {
      showNotification('error', 'Module title cannot be empty.')
      return
    }

    try {
      const order = courses.find((course) => course.id === courseId)?.moduleCount ?? 0
      await createModule(courseId, { title, order: order + 1 })
      showNotification('success', 'Module added successfully.')
      setModuleTitles((current) => ({ ...current, [courseId]: '' }))
      setAddingModuleFor(null)
      await loadCourses()
    } catch {
      showNotification('error', 'Could not add module. Please try again.')
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Trainer course management</p>
          <h2 className="text-4xl font-bold text-white">Manage Courses</h2>
          <p className="mt-2 text-slate-400">Create, delete, and expand course content from one place.</p>
        </div>
        <Link
          to="/trainer/dashboard"
          className="inline-flex items-center gap-2 rounded-3xl bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
        >
          <ArrowRight className="w-4 h-4" />
          Back to Dashboard
        </Link>
      </div>

      {notification && (
        <div className={`mb-6 rounded-3xl border px-4 py-3 text-sm ${notification.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200' : 'border-red-500/30 bg-red-500/10 text-red-200'}`}>
          {notification.message}
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-3xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-3xl border border-slate-700 bg-slate-900 p-12 text-center text-slate-400">Loading courses...</div>
      ) : courses.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-900 p-12 text-center text-slate-400">
          <BookOpen className="mx-auto mb-4 h-10 w-10 text-emerald-400" />
          <p>No courses found. Create a new course from the dashboard to get started.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {courses.map((course, index) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-xl shadow-slate-950/20"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="mb-3 flex items-center gap-3 text-sm text-slate-400">
                    <div className="rounded-2xl bg-emerald-500/10 p-2 text-emerald-300">
                      <Layers className="h-4 w-4" />
                    </div>
                    <span>{course.moduleCount} module{course.moduleCount !== 1 ? 's' : ''}</span>
                  </div>
                  <h3 className="text-2xl font-semibold text-white">{course.title}</h3>
                  <p className="mt-3 text-slate-400 line-clamp-2">{course.description}</p>
                </div>
                <div className="flex flex-col gap-3 sm:items-end">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/trainer/courses/${course.id}`}
                      className="inline-flex items-center gap-2 rounded-3xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                    >
                      <BookOpen className="w-4 h-4" />
                      Open Course
                    </Link>
                    <button
                      type="button"
                      onClick={() => setAddingModuleFor(course.id)}
                      className="inline-flex items-center gap-2 rounded-3xl bg-slate-800 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
                    >
                      <Plus className="w-4 h-4" />
                      Add Module
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteCourse(course.id)}
                      className="inline-flex items-center gap-2 rounded-3xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-500/20"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete Course
                    </button>
                  </div>
                  {addingModuleFor === course.id && (
                    <div className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-950 p-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <input
                          type="text"
                          value={moduleTitles[course.id] ?? ''}
                          onChange={(e) => setModuleTitle(course.id, e.target.value)}
                          placeholder="New module title"
                          className="flex-1 rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                        <button
                          type="button"
                          onClick={() => void handleAddModule(course.id)}
                          className="inline-flex items-center gap-2 rounded-3xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                        >
                          Add Module
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAddingModuleFor(null)}
                        className="mt-3 text-sm text-slate-400 hover:text-slate-200"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}