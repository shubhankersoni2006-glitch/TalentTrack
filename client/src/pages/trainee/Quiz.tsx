import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { startAttempt, submitAnswer } from '../../api/attempts'
import type { AttemptResponse, AttemptQuestionOption } from '../../types'

function Quiz() {
  const { assessmentId } = useParams<{ assessmentId: string }>()
  const navigate = useNavigate()

  const [attempt, setAttempt] = useState<AttemptResponse | null>(null)
  const [selectedOption, setSelectedOption] = useState<AttemptQuestionOption | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [questionNumber, setQuestionNumber] = useState(1)
  const [error, setError] = useState('')

  const begin = async (id: string) => {
    setLoading(true)
    setError('')
    try {
      const response = await startAttempt({ assessmentId: id })
      setAttempt(response)
    } catch {
      setError('Unable to start the assessment. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (assessmentId) {
      const timer = window.setTimeout(() => {
        void begin(assessmentId)
      }, 0)
      return () => window.clearTimeout(timer)
    }
    return undefined
  }, [assessmentId])

  const handleSubmit = async () => {
    if (!attempt || !attempt.nextQuestionId || !selectedOption) return
    setSubmitting(true)

    const response = await submitAnswer({
      attemptId: attempt.attemptId,
      questionId: attempt.nextQuestionId,
      traineeResponseText: selectedOption.text,
      selectedOptionId: selectedOption.id,
    })

    setAttempt(response)
    setSelectedOption(null)
    setQuestionNumber((n) => n + 1)
    setSubmitting(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <p className="text-slate-400">Starting assessment...</p>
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

  if (!attempt) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <p className="text-red-400">Could not start assessment.</p>
      </div>
    )
  }

  if (attempt.isComplete) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-slate-800 rounded-2xl p-8 border border-slate-700 text-center">
          <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">🎉</span>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Assessment Complete!</h2>
          <p className="text-slate-400 mb-6">Here's how you did</p>

          <div className="bg-slate-900 rounded-xl p-6 mb-6">
            <p className="text-5xl font-bold text-emerald-400 mb-1">
              {Math.round(attempt.finalScore ?? 0)}%
            </p>
            <p className="text-slate-500 text-sm">Final Score</p>
          </div>

          <button
            onClick={() => navigate('/trainee/dashboard')}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold rounded-lg py-2.5 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
      <div className="max-w-2xl w-full">
        <div className="flex items-center justify-between mb-6">
          <span className="text-slate-400 text-sm">Question {questionNumber}</span>
        </div>

        <div className="bg-slate-800 rounded-2xl p-8 border border-slate-700">
          <h2 className="text-xl font-medium text-white mb-6">
            {attempt.nextQuestionText}
          </h2>

          <div className="space-y-3 mb-8">
            {attempt.nextQuestionOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => setSelectedOption(option)}
                className={`w-full text-left px-5 py-3.5 rounded-xl border transition-all ${
                  selectedOption?.id === option.id
                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                    : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-600'
                }`}
              >
                {option.text}
              </button>
            ))}
          </div>

          <button
            onClick={handleSubmit}
            disabled={!selectedOption || submitting}
            className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-900 font-semibold rounded-lg py-3 transition-colors"
          >
            {submitting ? 'Submitting...' : 'Submit Answer'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Quiz
