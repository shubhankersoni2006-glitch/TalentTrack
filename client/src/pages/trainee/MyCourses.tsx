import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, ChevronDown, ChevronUp, ClipboardList, PlayCircle } from 'lucide-react'
import { getMyEnrolledCourses } from '../../api/courses'
import { getAssessmentsByCourse } from '../../api/assessments'
import type { AssessmentResponse } from '../../api/assessments'
import type { CourseResponse } from '../../types'

export default function MyCourses() {
  const [courses, setCourses] = useState<CourseResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [assessmentsByCourse, setAssessmentsByCourse] = useState<Record<string, AssessmentResponse[]>>({})
  const [assessmentsLoading, setAssessmentsLoading] = useState<string | null>(null)

  useEffect(() => {
    const loadCourses = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await getMyEnrolledCourses()
        setCourses(data)
      } catch {
        setError('Unable to load your courses. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    void loadCourses()
  }, [])

  const toggleCourse = async (courseId: string) => {
    if (expandedId === courseId) {
      setExpandedId(null)
      return
    }

    setExpandedId(courseId)

    if (!assessmentsByCourse[courseId]) {
      setAssessmentsLoading(courseId)
      try {
        const assessments = await getAssessmentsByCourse(courseId)
        setAssessmentsByCourse((current) => ({ ...current, [courseId]: assessments }))
      } catch {
        setAssessmentsByCourse((current) => ({ ...current, [courseId]: [] }))
      } finally {
        setAssessmentsLoading(null)
      }
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-4 rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-emerald-300">My Courses</p>
            <h1 className="mt-3 text-4xl font-semibold text-white">Continue your learning journey</h1>
            <p className="mt-3 max-w-2xl text-slate-400">Access the courses you're enrolled in and jump into an assessment whenever you're ready.</p>
          </div>
          <Link
            to="/trainee/browse-courses"
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            <BookOpen className="h-4 w-4" />
            Browse Courses
          </Link>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-12 text-center text-slate-400">Loading your courses...</div>
        ) : error ? (
          <div className="rounded-3xl border border-red-500/30 bg-red-500/10 p-8 text-center text-red-300">{error}</div>
        ) : courses.length === 0 ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-12 text-center text-slate-400">
            <p className="text-xl font-semibold text-white">You haven't enrolled in any courses yet.</p>
            <p className="mt-2 text-slate-500">Browse the catalog to find a course that fits your goals.</p>
            <Link
              to="/trainee/browse-courses"
              className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              <BookOpen className="h-4 w-4" />
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="grid gap-6">
            {courses.map((course, index) => (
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
                  <div className="rounded-3xl bg-slate-950/80 px-3 py-2 text-xs uppercase tracking-[0.28em] text-slate-400">{course.moduleCount} modules</div>
                </div>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-400">
                  <span>Trainer: {course.createdByName}</span>
                  <span>Avg. rating: {course.averageRating.toFixed(1)}</span>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => void toggleCourse(course.id)}
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-emerald-500 hover:text-emerald-300"
                  >
                    <ClipboardList className="h-4 w-4" />
                    {expandedId === course.id ? 'Hide Assessments' : 'View Assessments'}
                    {expandedId === course.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                </div>

                {expandedId === course.id && (
                  <div className="mt-5 rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
                    {assessmentsLoading === course.id ? (
                      <p className="text-sm text-slate-400">Loading assessments...</p>
                    ) : (assessmentsByCourse[course.id]?.length ?? 0) === 0 ? (
                      <p className="text-sm text-slate-400">No assessments are available for this course yet.</p>
                    ) : (
                      <ul className="grid gap-3">
                        {assessmentsByCourse[course.id].map((assessment) => (
                          <li
                            key={assessment.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 px-4 py-3"
                          >
                            <div>
                              <p className="font-medium text-white">{assessment.title}</p>
                              <p className="text-xs text-slate-500">{assessment.questionCount} question{assessment.questionCount !== 1 ? 's' : ''}</p>
                            </div>
                            <Link
                              to={`/trainee/quiz/${assessment.id}`}
                              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                            >
                              <PlayCircle className="h-4 w-4" />
                              Start Assessment
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
