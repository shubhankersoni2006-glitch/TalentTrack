import { useEffect, useState } from 'react'
import { BookOpen, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react'
import { getAllCourses } from '../../api/courses'
import { getModulesByCourse } from '../../api/modules'
import { generateQuestion, createQuestion } from '../../api/questions'
import { getAssessmentsByCourse, createAssessment, type AssessmentResponse } from '../../api/assessments'
import type { CourseResponse, ModuleResponse } from '../../types'

const SKILLS = [
  { id: '11111111-1111-1111-1111-111111111111', name: 'SQL' },
  { id: '22222222-2222-2222-2222-222222222222', name: 'C#' },
  { id: '33333333-3333-3333-3333-333333333333', name: 'React' },
  { id: '44444444-4444-4444-4444-444444444444', name: 'Docker' },
  { id: '55555555-5555-5555-5555-555555555555', name: 'Communication' },
]

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'] as const

type Difficulty = (typeof DIFFICULTIES)[number]

interface EditableGeneratedQuestion {
  text: string
  options: Array<{ text: string; isCorrect: boolean }>
}

export default function TrainerAssessments() {
  const [courses, setCourses] = useState<CourseResponse[]>([])
  const [modules, setModules] = useState<ModuleResponse[]>([])
  const [assessments, setAssessments] = useState<AssessmentResponse[]>([])
  const [selectedCourseId, setSelectedCourseId] = useState('')
  const [selectedModuleId, setSelectedModuleId] = useState('')
  const [selectedSkillId, setSelectedSkillId] = useState(SKILLS[0].id)
  const [topic, setTopic] = useState('')
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium')
  const [questionCount, setQuestionCount] = useState(3)
  const [generating, setGenerating] = useState(false)
  const [savingAssessment, setSavingAssessment] = useState(false)
  const [generatedQuestions, setGeneratedQuestions] = useState<EditableGeneratedQuestion[]>([])
  const [error, setError] = useState('')
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message })
    window.setTimeout(() => setNotification(null), 5000)
  }

  const loadCourses = async () => {
    setError('')
    try {
      const data = await getAllCourses()
      setCourses(data)
      if (!selectedCourseId && data.length > 0) {
        setSelectedCourseId(data[0].id)
      }
    } catch {
      setError('Unable to load courses. Please refresh the page.')
    }
  }

  const loadModules = async (courseId: string) => {
    if (!courseId) {
      setModules([])
      setSelectedModuleId('')
      return
    }

    try {
      const moduleData = await getModulesByCourse(courseId)
      setModules(moduleData)
      if (moduleData.length > 0) {
        setSelectedModuleId(moduleData[0].id)
      } else {
        setSelectedModuleId('')
      }
    } catch {
      setError('Unable to load modules for the selected course.')
      setModules([])
      setSelectedModuleId('')
    }
  }

  const loadAssessments = async (courseId: string) => {
    if (!courseId) {
      setAssessments([])
      return
    }

    try {
      const assessmentData = await getAssessmentsByCourse(courseId)
      setAssessments(assessmentData)
    } catch {
      setError('Unable to load assessments for the selected course.')
      setAssessments([])
    }
  }

  useEffect(() => {
    queueMicrotask(() => {
      void loadCourses()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- loadCourses is recreated every render; only run this on mount.
  }, [])

  useEffect(() => {
    if (selectedCourseId) {
      queueMicrotask(() => {
        void loadModules(selectedCourseId)
        void loadAssessments(selectedCourseId)
      })
    }
  }, [selectedCourseId])

  const handleCourseChange = (courseId: string) => {
    setSelectedCourseId(courseId)
    setGeneratedQuestions([])
    setError('')
  }

  const handleGenerate = async () => {
    if (!selectedModuleId) {
      showNotification('error', 'Please select a module before generating questions.')
      return
    }

    if (!topic.trim()) {
      showNotification('error', 'Please enter a topic for AI generation.')
      return
    }

    setGenerating(true)
    setError('')
    setGeneratedQuestions([])

    try {
      const results: EditableGeneratedQuestion[] = []
      for (let index = 0; index < questionCount; index += 1) {
        const generated = await generateQuestion(selectedModuleId, {
          topic: topic.trim(),
          difficulty,
          skillId: selectedSkillId,
        })

        results.push({
          text: generated.text,
          options: generated.options.map((option) => ({ text: option.text, isCorrect: option.isCorrect })),
        })
      }

      setGeneratedQuestions(results)
      showNotification('success', `${results.length} AI questions generated. Review and save to create the assessment.`)
    } catch {
      setError('AI generation failed. Please try again with a simpler topic or check your AI configuration.')
    } finally {
      setGenerating(false)
    }
  }

  const handleQuestionTextChange = (index: number, value: string) => {
    setGeneratedQuestions((current) =>
      current.map((question, idx) => (idx === index ? { ...question, text: value } : question)),
    )
  }

  const handleOptionTextChange = (questionIndex: number, optionIndex: number, value: string) => {
    setGeneratedQuestions((current) =>
      current.map((question, idx) =>
        idx === questionIndex
          ? {
              ...question,
              options: question.options.map((option, optIdx) =>
                optIdx === optionIndex ? { ...option, text: value } : option,
              ),
            }
          : question,
      ),
    )
  }

  const handleMarkCorrect = (questionIndex: number, optionIndex: number) => {
    setGeneratedQuestions((current) =>
      current.map((question, idx) =>
        idx === questionIndex
          ? {
              ...question,
              options: question.options.map((option, optIdx) => ({
                ...option,
                isCorrect: optIdx === optionIndex,
              })),
            }
          : question,
      ),
    )
  }

  const handleSaveAssessment = async () => {
    if (!selectedModuleId || generatedQuestions.length === 0) {
      showNotification('error', 'No generated questions available to save.')
      return
    }

    setSavingAssessment(true)
    setError('')

    try {
      const createdQuestionIds: string[] = []
      for (const question of generatedQuestions) {
        const cleanedOptions = question.options.filter((option) => option.text.trim() !== '')
        if (cleanedOptions.length < 2 || !cleanedOptions.some((option) => option.isCorrect)) {
          throw new Error('Each question must have at least 2 options and one correct answer.')
        }

        const createdQuestion = await createQuestion(selectedModuleId, {
          text: question.text,
          type: 'MultipleChoice',
          difficulty,
          skillId: selectedSkillId,
          options: cleanedOptions,
        })
        createdQuestionIds.push(createdQuestion.id)
      }

      const assessmentTitle = `AI Assessment: ${topic.trim().slice(0, 40)}`
      await createAssessment(selectedCourseId, {
        title: assessmentTitle,
        questionIds: createdQuestionIds,
      })

      showNotification('success', 'AI assessment saved successfully.')
      setGeneratedQuestions([])
      setTopic('')
      setQuestionCount(3)
      await loadAssessments(selectedCourseId)
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message)
        showNotification('error', err.message)
      } else {
        setError('Could not save the assessment. Please try again.')
        showNotification('error', 'Could not save the assessment. Please try again.')
      }
    } finally {
      setSavingAssessment(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-8 rounded-3xl border border-slate-700 bg-slate-900 p-8 shadow-xl shadow-slate-950/20">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Trainer assessments</p>
            <h1 className="text-4xl font-bold text-white">AI Assessment Generator</h1>
            <p className="mt-2 max-w-2xl text-slate-400">Generate, edit, and publish assessment questions with AI based on your course modules.</p>
          </div>
          <div className="rounded-3xl bg-slate-950/50 px-5 py-4 text-slate-200">
            <p className="text-sm text-slate-400">Current course count</p>
            <p className="mt-2 text-3xl font-semibold text-white">{courses.length}</p>
          </div>
        </div>
      </div>

      {notification && (
        <div className={`mb-6 rounded-3xl border px-4 py-3 text-sm ${notification.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200' : 'border-red-500/30 bg-red-500/10 text-red-200'}`}>
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? <CheckCircle2 className="h-4 w-4 text-emerald-300" /> : <AlertCircle className="h-4 w-4 text-red-300" />}
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-3xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        <div className="space-y-6">
          <section className="rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-xl shadow-slate-950/20">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-white">Generate AI assessment</h2>
                <p className="mt-2 text-slate-400">Choose a course and module, then generate multiple-choice questions with AI.</p>
              </div>
              <Sparkles className="h-10 w-10 rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-2 text-emerald-300" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm text-slate-200">
                Course
                <select
                  value={selectedCourseId}
                  onChange={(e) => handleCourseChange(e.target.value)}
                  className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>{course.title}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm text-slate-200">
                Module
                <select
                  value={selectedModuleId}
                  onChange={(e) => setSelectedModuleId(e.target.value)}
                  disabled={modules.length === 0}
                  className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {modules.map((module) => (
                    <option key={module.id} value={module.id}>{module.title}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm text-slate-200">
                Topic
                <input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. SQL JOIN operations"
                  className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </label>
              <label className="block text-sm text-slate-200">
                Difficulty
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                  className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {DIFFICULTIES.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm text-slate-200">
                Skill focus
                <select
                  value={selectedSkillId}
                  onChange={(e) => setSelectedSkillId(e.target.value)}
                  className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {SKILLS.map((skill) => (
                    <option key={skill.id} value={skill.id}>{skill.name}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm text-slate-200">
                Question count
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </label>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={handleGenerate}
                disabled={!selectedModuleId || generating}
                className="inline-flex items-center justify-center rounded-3xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
              >
                {generating ? 'Generating AI...' : 'Generate Assessment Questions'}
              </button>
              <p className="text-sm text-slate-400">Generated questions are editable before saving.</p>
            </div>
          </section>

          <section className="space-y-4">
            {generatedQuestions.map((question, questionIndex) => (
              <div key={questionIndex} className="rounded-3xl border border-slate-700 bg-slate-900 p-5 shadow-xl shadow-slate-950/10">
                <div className="mb-4 flex items-center justify-between gap-4">
                  <h3 className="text-lg font-semibold text-white">Question {questionIndex + 1}</h3>
                  <span className="text-xs uppercase tracking-[0.3em] text-slate-500">Editable</span>
                </div>
                <textarea
                  value={question.text}
                  onChange={(e) => handleQuestionTextChange(questionIndex, e.target.value)}
                  rows={3}
                  className="w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <div className="mt-4 space-y-3">
                  {question.options.map((option, optionIndex) => (
                    <label key={optionIndex} className="flex items-center gap-3 rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100">
                      <input
                        type="radio"
                        checked={option.isCorrect}
                        onChange={() => handleMarkCorrect(questionIndex, optionIndex)}
                        className="accent-emerald-500"
                      />
                      <input
                        type="text"
                        value={option.text}
                        onChange={(e) => handleOptionTextChange(questionIndex, optionIndex, e.target.value)}
                        className="w-full bg-transparent text-slate-100 focus:outline-none"
                      />
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </section>

          {generatedQuestions.length > 0 && (
            <button
              type="button"
              onClick={handleSaveAssessment}
              disabled={savingAssessment}
              className="rounded-3xl bg-slate-200 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-300 disabled:opacity-60"
            >
              {savingAssessment ? 'Saving assessment…' : 'Save AI Assessment'}
            </button>
          )}
        </div>

        <aside className="space-y-6">
          <div className="rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-xl shadow-slate-950/20">
            <p className="text-sm uppercase tracking-[0.3em] text-emerald-300">Current course</p>
            <h2 className="mt-3 text-2xl font-semibold text-white">{courses.find((course) => course.id === selectedCourseId)?.title || 'No course selected'}</h2>
            <p className="mt-2 text-slate-400">Use this panel to review modules and existing assessments for the selected course.</p>
          </div>

          <div className="rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-xl shadow-slate-950/20">
            <div className="flex items-center gap-3 text-slate-400">
              <Sparkles className="h-5 w-5 text-emerald-400" />
              <span className="text-sm uppercase tracking-[0.3em]">Modules</span>
            </div>
            <div className="mt-4 space-y-3">
              {modules.length === 0 ? (
                <p className="text-slate-500">No modules available. Add modules in course details or Manage Courses.</p>
              ) : (
                modules.map((module) => (
                  <div key={module.id} className="rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-slate-200">
                    <p className="font-semibold text-white">{module.title}</p>
                    <p className="text-sm text-slate-500">Order {module.order}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-xl shadow-slate-950/20">
            <div className="flex items-center gap-3 text-slate-400">
              <BookOpen className="h-5 w-5 text-emerald-400" />
              <span className="text-sm uppercase tracking-[0.3em]">Existing assessments</span>
            </div>
            <div className="mt-4 space-y-3">
              {assessments.length === 0 ? (
                <p className="text-slate-500">No assessments created for this course yet.</p>
              ) : (
                assessments.map((assessment) => (
                  <div key={assessment.id} className="rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-slate-200">
                    <p className="font-semibold text-white">{assessment.title}</p>
                    <p className="text-sm text-slate-500">{assessment.questionCount} questions</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
