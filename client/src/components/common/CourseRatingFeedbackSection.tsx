import { useCallback, useEffect, useMemo, useState } from 'react'
import { MessageSquareText, Star, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'
import { StarRating } from './StarRating'
import { getMyProfile } from '../../api/profile'
import {
  createCourseFeedback,
  createCourseRating,
  getCourseAverageRating,
  getCourseFeedback,
  getMyCourseRating,
  updateCourseFeedback,
  updateCourseRating,
  getCourseRatings,
  getTrainerCourseFeedback
} from '../../api/courseRatings'
import type { CourseFeedbackResponse, CourseRatingResponse, CreateCourseFeedbackRequest, CreateCourseRatingRequest, UpdateCourseFeedbackRequest, UpdateCourseRatingRequest } from '../../types'
import { useAuth } from '../../context/AuthContext'

interface Props {
  courseId: string
  isTrainerView?: boolean
}

export function CourseRatingFeedbackSection({ courseId, isTrainerView = false }: Props) {
  const { role } = useAuth()
  const isTrainee = role === 'Trainee'

  const [averageRating, setAverageRating] = useState(0)
  const [ratingCount, setRatingCount] = useState(0)
  const [ratings, setRatings] = useState<CourseRatingResponse[]>([])
  const [feedbacks, setFeedbacks] = useState<CourseFeedbackResponse[]>([])
  const [myRating, setMyRating] = useState<CourseRatingResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [ratingValue, setRatingValue] = useState(0)
  const [feedbackComment, setFeedbackComment] = useState('')
  const [editingRating, setEditingRating] = useState(false)
  const [editingFeedback, setEditingFeedback] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [avg, ratingList, feedbackList, myRatingData, profile] = await Promise.all([
        getCourseAverageRating(courseId),
        getCourseRatings(courseId),
        isTrainerView ? getTrainerCourseFeedback(courseId) : getCourseFeedback(courseId),
        isTrainee ? getMyCourseRating(courseId) : Promise.resolve(null),
        isTrainee ? getMyProfile() : Promise.resolve(null)
      ])
      setAverageRating(avg)
      setRatingCount(ratingList.length)
      setRatings(ratingList)
      setFeedbacks(feedbackList)
      if (myRatingData) {
        setMyRating(myRatingData)
        setRatingValue(myRatingData.rating)
      }
      setCurrentUserId(profile?.id ?? null)
    } catch {
      setError('Unable to load ratings and feedback right now.')
    } finally {
      setLoading(false)
    }
  }, [courseId, isTrainerView, isTrainee])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadData()
  }, [loadData])

  const handleSubmitRating = async () => {
    if (!isTrainee) return
    setSubmitting(true)
    setError(null)
    setMessage(null)
    try {
      const payload: CreateCourseRatingRequest | UpdateCourseRatingRequest = { rating: ratingValue }
      if (myRating) {
        await updateCourseRating(courseId, payload)
        setMessage('Your rating was updated successfully.')
      } else {
        await createCourseRating(courseId, payload)
        setMessage('Your rating was submitted successfully.')
      }
      setEditingRating(false)
      await loadData()
    } catch (err) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(message || 'Unable to save your rating.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmitFeedback = async () => {
    if (!isTrainee) return
    setSubmitting(true)
    setError(null)
    setMessage(null)
    try {
      const payload: CreateCourseFeedbackRequest | UpdateCourseFeedbackRequest = { comment: feedbackComment.trim() }
      const ownFeedback = feedbacks.find((item) => item.userId === currentUserId)
      if (ownFeedback) {
        await updateCourseFeedback(courseId, payload)
        setMessage('Your feedback was updated successfully.')
      } else {
        await createCourseFeedback(courseId, payload)
        setMessage('Your feedback was submitted successfully.')
      }
      setEditingFeedback(false)
      await loadData()
    } catch (err) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(message || 'Unable to save your feedback.')
    } finally {
      setSubmitting(false)
    }
  }

  const ownFeedback = useMemo(() => feedbacks.find((item) => item.userId === currentUserId), [feedbacks, currentUserId])
  const hasSubmittedFeedback = Boolean(ownFeedback)

  if (loading) {
    return (
      <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6">
        <div className="flex items-center gap-2 text-slate-400"><Loader2 className="w-4 h-4 animate-spin" /> Loading ratings...</div>
      </div>
    )
  }

  return (
    <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white">Ratings & Feedback</h3>
          <p className="text-sm text-slate-400">Learners can share how useful this course was after completion.</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-semibold text-white">{averageRating.toFixed(1)}</div>
          <div className="text-sm text-slate-400">{ratingCount} rating{ratingCount === 1 ? '' : 's'}</div>
        </div>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
          <CheckCircle2 className="w-4 h-4" /> {message}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      {isTrainee && (
        <div className="space-y-4 rounded-xl border border-slate-700 bg-slate-900/60 p-4">
          <div>
            <h4 className="text-sm font-semibold text-white">Your rating</h4>
            <p className="text-sm text-slate-400">Rate this course from 1 to 5 stars after you complete it.</p>
          </div>
          <div className="flex items-center gap-3">
            <StarRating value={ratingValue} onChange={setRatingValue} />
            <span className="text-sm text-slate-300">{ratingValue}/5</span>
          </div>
          {!editingRating ? (
            <button onClick={() => setEditingRating(true)} className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-900">
              {myRating ? 'Edit Rating' : 'Submit Rating'}
            </button>
          ) : (
            <div className="flex gap-3">
              <button onClick={handleSubmitRating} disabled={submitting} className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-900 disabled:opacity-60">
                {submitting ? 'Saving...' : myRating ? 'Save Rating' : 'Submit Rating'}
              </button>
              <button onClick={() => { setEditingRating(false); setRatingValue(myRating?.rating ?? 0) }} className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-300">
                Cancel
              </button>
            </div>
          )}

          <div>
            <h4 className="text-sm font-semibold text-white">Your feedback</h4>
            <p className="text-sm text-slate-400">Feedback is optional, but it helps future learners.</p>
          </div>
          <textarea
            value={feedbackComment}
            onChange={(e) => setFeedbackComment(e.target.value)}
            rows={3}
            placeholder="Share your experience with this course..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500"
          />
          {!editingFeedback ? (
            <button onClick={() => { setEditingFeedback(true); setFeedbackComment(ownFeedback?.comment ?? '') }} className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-300">
              {hasSubmittedFeedback ? 'Edit Feedback' : 'Submit Feedback'}
            </button>
          ) : (
            <div className="flex gap-3">
              <button onClick={handleSubmitFeedback} disabled={submitting} className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-900 disabled:opacity-60">
                {submitting ? 'Saving...' : hasSubmittedFeedback ? 'Save Feedback' : 'Submit Feedback'}
              </button>
              <button onClick={() => { setEditingFeedback(false); setFeedbackComment(ownFeedback?.comment ?? '') }} className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-300">
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <MessageSquareText className="w-4 h-4 text-emerald-400" /> Feedback from learners
        </div>
        {feedbacks.length === 0 ? (
          <p className="text-sm text-slate-400">No feedback has been shared yet.</p>
        ) : (
          feedbacks.map((item) => (
            <div key={item.id} className="rounded-xl border border-slate-700 bg-slate-900/50 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-white">{item.userName}</p>
                  <p className="text-xs text-slate-500">{new Date(item.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-1 text-amber-400">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span className="text-sm text-slate-300">{ratings.find((r) => r.userId === item.userId)?.rating ?? '—'}</span>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-300">{item.comment}</p>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
