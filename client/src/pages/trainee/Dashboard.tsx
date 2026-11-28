import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, Activity, Award, PlayCircle } from 'lucide-react'
import { getAllCourses, getTraineeCounts } from '../../api/courses'
import { getAssessmentsByCourse } from '../../api/assessments'
import type { AssessmentResponse } from '../../api/assessments'
import { useAuth } from '../../context/AuthContext'
import { DashboardCard, ProgressCard } from '../../components/common'
import type { CourseResponse } from '../../types'

function TraineeDashboard() {
  const [courses, setCourses] = useState<CourseResponse[]>([])
  const [assessmentsByCourse, setAssessmentsByCourse] = useState<Record<string, AssessmentResponse[]>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [enrolledCount, setEnrolledCount] = useState(0)
  const [assessmentsCount, setAssessmentsCount] = useState(0)

  const { fullName } = useAuth()
  const navigate = useNavigate()

  const loadCourses = async () => {
    setLoading(true)
    setError('')
    try {
      const courseData = await getAllCourses()
      setCourses(courseData)

      const assessmentsMap: Record<string, AssessmentResponse[]> = {}
      await Promise.all(
        courseData.map(async (course) => {
          assessmentsMap[course.id] = await getAssessmentsByCourse(course.id)
        }),
      )
      setAssessmentsByCourse(assessmentsMap)
      try {
        const counts = await getTraineeCounts()
        setEnrolledCount(counts.coursesEnrolledCount)
        setAssessmentsCount(counts.assessmentsTakenCount)
      } catch {
        // ignore
      }
    } catch {
      setError('Unable to load dashboard data. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const load = async () => {
      await loadCourses()
    }
    void load()
  }, [])

  const totalAssessments = assessmentsCount || Object.values(assessmentsByCourse).flat().length

  if (loading) {
    return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-400">Loading dashboard...</div>
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      {error && (
        <div className="mb-6 rounded-3xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}
      <div className="mb-8 space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Learner dashboard</p>
            <h2 className="text-4xl font-bold text-white">Hi {fullName ?? 'Learner'}, continue your journey</h2>
            <p className="mt-2 text-slate-400">Browse courses, review assessments, and track your progress.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            <DashboardCard title="Courses" value={enrolledCount.toString()} subtitle="Active pathways" icon={BookOpen} accent="emerald" />
            <DashboardCard title="Assessments" value={totalAssessments.toString()} subtitle="Ready to start" icon={Award} accent="sky" />
            <DashboardCard title="Progress" value="In motion" subtitle="Keep momentum" icon={Activity} accent="rose" />
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <ProgressCard label="Weekly learning" progress={56} color="emerald" />
          <ProgressCard label="Skill mastery" progress={72} color="sky" />
        </div>
      </div>

      {courses.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-900 p-12 text-center text-slate-400">
          <BookOpen className="mx-auto mb-4 h-10 w-10 text-emerald-400" />
          <p>No courses are available yet. Check back later or ask your trainer to assign learning paths.</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course, i) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              className="rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-xl shadow-slate-950/20"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-3xl bg-emerald-500/10 text-emerald-400">
                <BookOpen className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">{course.title}</h3>
              <p className="text-slate-400 text-sm mb-5 line-clamp-2">{course.description}</p>
              {(assessmentsByCourse[course.id]?.length ?? 0) === 0 ? (
                <p className="text-slate-500 text-xs">No assessments available.</p>
              ) : (
                <div className="space-y-3">
                  {assessmentsByCourse[course.id].map((assessment) => (
                    <button
                      key={assessment.id}
                      onClick={() => navigate(`/trainee/quiz/${assessment.id}`)}
                      className="w-full rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span>{assessment.title}</span>
                        <PlayCircle className="h-4 w-4" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

export default TraineeDashboard
