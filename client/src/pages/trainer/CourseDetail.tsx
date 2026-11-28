import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getCourseById } from '../../api/courses'
import { getModulesByCourse, createModule } from '../../api/modules'
import { getQuestionsByModule, createQuestion, generateQuestion } from '../../api/questions'
import { getAssessmentsByCourse, createAssessment } from '../../api/assessments'
import type { AssessmentResponse } from '../../api/assessments'
import type { CourseResponse, ModuleResponse, QuestionResponse } from '../../types'
import { CourseRatingFeedbackSection } from '../../components/common/CourseRatingFeedbackSection'

const SKILLS = [
  { id: '11111111-1111-1111-1111-111111111111', name: 'SQL' },
  { id: '22222222-2222-2222-2222-222222222222', name: 'C#' },
  { id: '33333333-3333-3333-3333-333333333333', name: 'React' },
  { id: '44444444-4444-4444-4444-444444444444', name: 'Docker' },
  { id: '55555555-5555-5555-5555-555555555555', name: 'Communication' },
]

function CourseDetail() {
  const { courseId } = useParams<{ courseId: string }>()
  const navigate = useNavigate()

  const [course, setCourse] = useState<CourseResponse | null>(null)
  const [modules, setModules] = useState<ModuleResponse[]>([])
  const [questionsByModule, setQuestionsByModule] = useState<Record<string, QuestionResponse[]>>({})
  const [assessments, setAssessments] = useState<AssessmentResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showModuleForm, setShowModuleForm] = useState(false)
  const [moduleTitle, setModuleTitle] = useState('')

  const [activeModuleId, setActiveModuleId] = useState<string | null>(null)
  const [questionText, setQuestionText] = useState('')
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium')
  const [skillId, setSkillId] = useState(SKILLS[0].id)
  const [options, setOptions] = useState(['', '', '', ''])
  const [correctIndex, setCorrectIndex] = useState(0)
  const [aiTopic, setAiTopic] = useState('')
  const [showAiForm, setShowAiForm] = useState<string | null>(null)
  const [generatingAi, setGeneratingAi] = useState(false)

  const [showAssessmentForm, setShowAssessmentForm] = useState(false)
  const [assessmentTitle, setAssessmentTitle] = useState('')
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<Set<string>>(new Set())

  const loadAll = async (id: string) => {
    setLoading(true)
    setError('')
    try {
      const courseData = await getCourseById(id)
      setCourse(courseData)
      const moduleData = await getModulesByCourse(id)
      setModules(moduleData)

      const questionsMap: Record<string, QuestionResponse[]> = {}
      for (const mod of moduleData) {
        questionsMap[mod.id] = await getQuestionsByModule(mod.id)
      }
      setQuestionsByModule(questionsMap)

      const assessmentData = await getAssessmentsByCourse(id)
      setAssessments(assessmentData)
    } catch (err) {
      console.error(err)
      setError('Unable to load course details. Please refresh or sign in again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (courseId) {
      const timer = window.setTimeout(() => {
        void loadAll(courseId)
      }, 0)
      return () => window.clearTimeout(timer)
    }
    return undefined
  }, [courseId])

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!courseId) return
    setError('')
    try {
      await createModule(courseId, { title: moduleTitle, order: modules.length + 1 })
      setModuleTitle('')
      setShowModuleForm(false)
      await loadAll(courseId)
    } catch (err) {
      console.error(err)
      setError('Could not create the module. Please try again.')
    }
  }

  const handleCreateQuestion = async (e: React.FormEvent, moduleId: string) => {
    e.preventDefault()
    setError('')
    try {
      await createQuestion(moduleId, {
        text: questionText,
        type: 'MultipleChoice',
        difficulty,
        skillId,
        options: options
          .filter((o) => o.trim() !== '')
          .map((text, i) => ({ text, isCorrect: i === correctIndex })),
      })
      setQuestionText('')
      setOptions(['', '', '', ''])
      setActiveModuleId(null)
      if (courseId) await loadAll(courseId)
    } catch (err) {
      console.error(err)
      setError('Could not add the question. Please try again.')
    }
  }

  const handleGenerateAI = async (moduleId: string) => {
    setGeneratingAi(true)
    try {
      const generated = await generateQuestion(moduleId, { topic: aiTopic, difficulty, skillId })
      setQuestionText(generated.text)
      setOptions(generated.options.map((o) => o.text))
      setCorrectIndex(generated.options.findIndex((o) => o.isCorrect))
      setActiveModuleId(moduleId)
      setShowAiForm(null)
      setAiTopic('')
    } catch (err) {
      console.error(err)
      alert('AI generation failed. Please try again.')
    } finally {
      setGeneratingAi(false)
    }
  }
  const toggleQuestionSelection = (questionId: string) => {
    const newSet = new Set(selectedQuestionIds)
    if (newSet.has(questionId)) {
      newSet.delete(questionId)
    } else {
      newSet.add(questionId)
    }
    setSelectedQuestionIds(newSet)
  }

  const handleCreateAssessment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!courseId || selectedQuestionIds.size === 0) return
    setError('')
    try {
      await createAssessment(courseId, {
        title: assessmentTitle,
        questionIds: Array.from(selectedQuestionIds),
      })
      setAssessmentTitle('')
      setSelectedQuestionIds(new Set())
      setShowAssessmentForm(false)
      await loadAll(courseId)
    } catch (err) {
      console.error(err)
      setError('Could not create the assessment. Please try again.')
    }
  }

  const allQuestions = Object.values(questionsByModule).flat()

  if (loading) {
    return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-400">Loading...</div>
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
        <div className="max-w-xl rounded-3xl border border-red-500/30 bg-red-500/10 p-8 text-center text-red-100">
          <h2 className="text-xl font-semibold mb-3">Failed to load course details</h2>
          <p className="mb-6 text-slate-200">{error}</p>
          <button
            onClick={() => {
              if (courseId) {
                void loadAll(courseId)
              } else {
                navigate('/trainer/dashboard')
              }
            }}
            className="rounded-3xl bg-emerald-500 px-5 py-3 text-slate-950 font-semibold hover:bg-emerald-400 transition"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <nav className="border-b border-slate-800 bg-slate-950/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/trainer/dashboard')}
            className="text-slate-400 hover:text-white transition-colors"
          >
            ← Back
          </button>
          <h1 className="text-lg font-semibold text-white">{course?.title}</h1>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-10 space-y-12">
        <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6">
          <h2 className="text-xl font-bold text-white mb-2">Course Overview</h2>
          <p className="text-slate-400">{course?.description}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-300">
            <span className="rounded-full border border-slate-700 px-3 py-1">{course?.moduleCount ?? 0} modules</span>
            <span className="rounded-full border border-slate-700 px-3 py-1">{course?.averageRating.toFixed(1) ?? '0.0'} avg rating</span>
            <span className="rounded-full border border-slate-700 px-3 py-1">{course?.ratingCount ?? 0} ratings</span>
          </div>
        </div>

        <CourseRatingFeedbackSection courseId={courseId ?? ''} isTrainerView />

        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Modules</h2>
            <button
              onClick={() => setShowModuleForm(!showModuleForm)}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold rounded-lg px-4 py-2 text-sm transition-colors"
            >
              {showModuleForm ? 'Cancel' : '+ Add Module'}
            </button>
          </div>

          {showModuleForm && (
            <form onSubmit={handleCreateModule} className="bg-slate-800 rounded-xl p-5 border border-slate-700 mb-6 flex gap-3">
              <input
                type="text"
                required
                value={moduleTitle}
                onChange={(e) => setModuleTitle(e.target.value)}
                placeholder="Module title, e.g. SELECT Statements"
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button type="submit" className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold rounded-lg px-5 py-2 transition-colors">
                Add
              </button>
            </form>
          )}

          {modules.length === 0 ? (
            <div className="text-center py-12 bg-slate-800/50 rounded-2xl border border-dashed border-slate-700 text-slate-400">
              No modules yet. Add your first one above.
            </div>
          ) : (
            <div className="space-y-4">
              {modules.map((mod) => (
                <div key={mod.id} className="bg-slate-800 rounded-xl border border-slate-700 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-white">{mod.title}</h3>
                    <button
                      onClick={() => setActiveModuleId(activeModuleId === mod.id ? null : mod.id)}
                      className="text-emerald-400 hover:text-emerald-300 text-sm font-medium"
                    >
                      {activeModuleId === mod.id ? 'Cancel' : '+ Add Question'}
                    </button>
                    <button
                      onClick={() => setShowAiForm(showAiForm === mod.id ? null : mod.id)}
                      className="text-purple-400 hover:text-purple-300 text-sm font-medium ml-3"
                    >
                      {showAiForm === mod.id ? 'Cancel' : '✨ Generate with AI'}
                    </button>
                  </div>
                  {showAiForm === mod.id && (
                    <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4 mb-4 flex gap-3">
                      <input
                        type="text"
                        value={aiTopic}
                        onChange={(e) => setAiTopic(e.target.value)}
                        placeholder="Topic, e.g. SQL JOIN operations"
                        className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                      <button
                        onClick={() => handleGenerateAI(mod.id)}
                        disabled={!aiTopic || generatingAi}
                        className="bg-purple-500 hover:bg-purple-400 disabled:opacity-40 text-white font-semibold rounded-lg px-4 py-2 text-sm transition-colors whitespace-nowrap"
                      >
                        {generatingAi ? 'Generating...' : 'Generate'}
                      </button>
                    </div>
                  )}
                  {(questionsByModule[mod.id]?.length ?? 0) > 0 && (
                    <div className="space-y-2 mb-4">
                      {questionsByModule[mod.id].map((q) => (
                        <div key={q.id} className="bg-slate-900 rounded-lg p-3 text-sm">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              q.difficulty === 'Easy' ? 'bg-emerald-500/20 text-emerald-400' :
                              q.difficulty === 'Medium' ? 'bg-amber-500/20 text-amber-400' :
                              'bg-red-500/20 text-red-400'
                            }`}>
                              {q.difficulty}
                            </span>
                            <span className="text-xs text-slate-500">{q.skillName}</span>
                          </div>
                          <p className="text-slate-200">{q.text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeModuleId === mod.id && (
                    <form onSubmit={(e) => handleCreateQuestion(e, mod.id)} className="bg-slate-900 rounded-lg p-4 space-y-3">
                      <input
                        type="text"
                        required
                        value={questionText}
                        onChange={(e) => setQuestionText(e.target.value)}
                        placeholder="Question text"
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />

                      <div className="flex gap-3">
                        <select
                          value={difficulty}
                          onChange={(e) => setDifficulty(e.target.value as 'Easy' | 'Medium' | 'Hard')}
                          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none"
                        >
                          <option value="Easy">Easy</option>
                          <option value="Medium">Medium</option>
                          <option value="Hard">Hard</option>
                        </select>

                        <select
                          value={skillId}
                          onChange={(e) => setSkillId(e.target.value)}
                          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none"
                        >
                          {SKILLS.map((s) => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-2">
                        {options.map((opt, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="correct"
                              checked={correctIndex === i}
                              onChange={() => setCorrectIndex(i)}
                              className="accent-emerald-500"
                            />
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const newOptions = [...options]
                                newOptions[i] = e.target.value
                                setOptions(newOptions)
                              }}
                              placeholder={`Option ${i + 1}${i === correctIndex ? ' (correct)' : ''}`}
                              className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                          </div>
                        ))}
                      </div>

                      <button type="submit" className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold rounded-lg px-4 py-2 text-sm transition-colors">
                        Save Question
                      </button>
                    </form>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Assessments</h2>
            <button
              onClick={() => setShowAssessmentForm(!showAssessmentForm)}
              disabled={allQuestions.length === 0}
              className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-900 font-semibold rounded-lg px-4 py-2 text-sm transition-colors"
            >
              {showAssessmentForm ? 'Cancel' : '+ Create Assessment'}
            </button>
          </div>

          {allQuestions.length === 0 && (
            <p className="text-slate-500 text-sm mb-4">Add some questions to a module first before creating an assessment.</p>
          )}

          {showAssessmentForm && (
            <form onSubmit={handleCreateAssessment} className="bg-slate-800 rounded-xl p-5 border border-slate-700 mb-6 space-y-4">
              <input
                type="text"
                required
                value={assessmentTitle}
                onChange={(e) => setAssessmentTitle(e.target.value)}
                placeholder="Assessment title, e.g. SQL Fundamentals Quiz"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />

              <div>
                <p className="text-slate-300 text-sm font-medium mb-2">Select questions to include:</p>
                <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                  {allQuestions.map((q) => (
                    <label key={q.id} className="flex items-start gap-3 bg-slate-900 rounded-lg p-3 cursor-pointer hover:bg-slate-900/70">
                      <input
                        type="checkbox"
                        checked={selectedQuestionIds.has(q.id)}
                        onChange={() => toggleQuestionSelection(q.id)}
                        className="mt-1 accent-emerald-500"
                      />
                      <div>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium mr-2 ${
                          q.difficulty === 'Easy' ? 'bg-emerald-500/20 text-emerald-400' :
                          q.difficulty === 'Medium' ? 'bg-amber-500/20 text-amber-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {q.difficulty}
                        </span>
                        <span className="text-slate-200 text-sm">{q.text}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={selectedQuestionIds.size === 0}
                className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-900 font-semibold rounded-lg px-5 py-2 transition-colors"
              >
                Create Assessment ({selectedQuestionIds.size} question{selectedQuestionIds.size !== 1 ? 's' : ''})
              </button>
            </form>
          )}

          {assessments.length === 0 ? (
            <div className="text-center py-12 bg-slate-800/50 rounded-2xl border border-dashed border-slate-700 text-slate-400">
              No assessments yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {assessments.map((a) => (
                <div key={a.id} className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                  <h3 className="font-semibold text-white mb-1">{a.title}</h3>
                  <p className="text-slate-500 text-sm">{a.questionCount} question{a.questionCount !== 1 ? 's' : ''}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CourseDetail
