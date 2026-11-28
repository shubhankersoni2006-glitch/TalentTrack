import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, CheckCircle2, Search, PlusCircle } from 'lucide-react'
import { getAllCourses, enrollCourse, getMyEnrolledCourses } from '../../api/courses'
import type { CourseResponse } from '../../types'

export default function BrowseCourses() {
  const location = useLocation()
  const params = new URLSearchParams(location.search)
  const initialQuery = params.get('q') ?? ''
  const [courses, setCourses] = useState<CourseResponse[]>([])
  const [search, setSearch] = useState(initialQuery)
  const [prevQuery, setPrevQuery] = useState(initialQuery)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [enrolledIds, setEnrolledIds] = useState<string[]>([])

  if (initialQuery !== prevQuery) {
    setPrevQuery(initialQuery)
    setSearch(initialQuery)
  }

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const courseData = await getAllCourses()
        setCourses(courseData)
        try {
          const enrolled = await getMyEnrolledCourses()
          setEnrolledIds(enrolled.map((c) => c.id))
        } catch {
          // ignore enrolled fetch errors
        }
      } catch {
        setError('Unable to load courses. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    void loadCourses()
  }, [initialQuery])

  const filteredCourses = useMemo(
    () =>
      courses.filter((course) => {
        const query = search.trim().toLowerCase()
        return (
          course.title.toLowerCase().includes(query) ||
          course.description.toLowerCase().includes(query) ||
          course.createdByName.toLowerCase().includes(query)
        )
      }),
    [courses, search],
  )

  const handleEnroll = async (courseId: string) => {
    try {
      await enrollCourse(courseId)
      setEnrolledIds((current) => (current.includes(courseId) ? current : [...current, courseId]))
    } catch {
      // noop
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-4 rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-emerald-300">Browse Courses</p>
            <h1 className="mt-3 text-4xl font-semibold text-white">Explore available learning paths</h1>
            <p className="mt-3 max-w-2xl text-slate-400">Search for courses, preview the catalog, and enroll in the paths that fit your goals.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-950/80 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-emerald-500 hover:text-white"
            >
              <BookOpen className="h-4 w-4" />
              Home
            </Link>
            <Link
              to="/trainee/dashboard"
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              <CheckCircle2 className="h-4 w-4" />
              My Dashboard
            </Link>
          </div>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl shadow-slate-950/20">
            <div className="flex items-center gap-3 rounded-3xl border border-slate-800/70 bg-slate-950/90 p-4">
              <Search className="h-5 w-5 text-emerald-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses by title, topic, or trainer"
                className="w-full bg-transparent text-slate-100 placeholder:text-slate-500 outline-none"
              />
            </div>
            <p className="mt-3 text-sm text-slate-500">Type keywords to filter the current course catalog instantly.</p>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl shadow-slate-950/20">
            <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Quick action</p>
            <p className="mt-3 text-slate-400">Click enroll to add the course to your learning queue.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">{courses.length} courses</span>
              <span className="inline-flex items-center rounded-full bg-slate-800/80 px-3 py-2 text-sm text-slate-300">{enrolledIds.length} enrolled</span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-12 text-center text-slate-400">Loading courses...</div>
        ) : error ? (
          <div className="rounded-3xl border border-red-500/30 bg-red-500/10 p-8 text-center text-red-300">{error}</div>
        ) : filteredCourses.length === 0 ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-12 text-center text-slate-400">
            <p className="text-xl font-semibold text-white">No courses matched your search.</p>
            <p className="mt-2 text-slate-500">Try a different keyword or clear the search field.</p>
          </div>
        ) : (
          <div className="grid gap-6 xl:grid-cols-2">
            {filteredCourses.map((course, index) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.05 }}
                className="rounded-4xl border border-slate-800 bg-slate-900/90 p-7 shadow-xl shadow-slate-950/20"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-lg font-semibold text-white">{course.title}</p>
                    <p className="mt-2 text-slate-400 text-sm line-clamp-3">{course.description}</p>
                  </div>
                  <div className="rounded-3xl bg-slate-950/80 px-3 py-2 text-xs uppercase tracking-[0.28em] text-slate-400">{course.ratingCount} reviews</div>
                </div>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-400">
                  <span>Trainer: {course.createdByName}</span>
                  <span>Avg. rating: {course.averageRating.toFixed(1)}</span>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleEnroll(course.id)}
                    disabled={enrolledIds.includes(course.id)}
                    className={`rounded-2xl px-5 py-3 text-sm font-semibold transition ${
                      enrolledIds.includes(course.id)
                        ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                        : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                    }`}
                  >
                    {enrolledIds.includes(course.id) ? 'Enrolled' : 'Enroll'}
                  </button>
                  <Link
                    to="/trainee/dashboard"
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-slate-200 transition hover:border-emerald-500 hover:text-emerald-300"
                  >
                    <PlusCircle className="h-4 w-4" />
                    View dashboard
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
