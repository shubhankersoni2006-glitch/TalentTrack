export type UserRole = 'Admin' | 'Trainer' | 'Trainee'

export interface AuthResponse {
  token: string
  fullName: string
  email: string
  role: UserRole
  profilePicturePath: string | null
  expiresAt: string
}

export interface ProfileResponse {
  id: string
  fullName: string
  email: string
  role: UserRole
  mobile?: string | null
  profilePicturePath?: string | null
}

export interface RegisterRequest {
  fullName: string
  email: string
  password: string
  role: UserRole
}

export interface LoginRequest {
  email: string
  password: string
}

export interface CourseResponse {
  id: string
  title: string
  description: string
  createdByName: string
  createdAt: string
  moduleCount: number
  averageRating: number
  ratingCount: number
}

export interface CreateCourseRequest {
  title: string
  description: string
}

export interface ModuleResponse {
  id: string
  title: string
  order: number
  courseId: string
}

export interface CreateModuleRequest {
  title: string
  order: number
}

export interface QuestionOptionResponse {
  id: string
  text: string
  isCorrect: boolean
}

export interface QuestionResponse {
  id: string
  text: string
  type: 'MultipleChoice' | 'Subjective'
  difficulty: 'Easy' | 'Medium' | 'Hard'
  skillName: string
  isAIGenerated: boolean
  options: QuestionOptionResponse[]
}

export interface CreateQuestionOptionRequest {
  text: string
  isCorrect: boolean
}

export interface CreateQuestionRequest {
  text: string
  type: 'MultipleChoice' | 'Subjective'
  difficulty: 'Easy' | 'Medium' | 'Hard'
  skillId: string
  options: CreateQuestionOptionRequest[]
}

export interface AttemptQuestionOption {
  id: string
  text: string
}
export interface AttemptResponse {
  attemptId: string
  nextQuestionId: string | null
  nextQuestionText: string | null
  nextQuestionOptions: AttemptQuestionOption[]
  isComplete: boolean
  finalScore: number | null
}

export interface StartAttemptRequest {
  assessmentId: string
}

export interface SubmitAnswerRequest {
  attemptId: string
  questionId: string
  traineeResponseText: string
  selectedOptionId: string | null
}

export interface CourseRatingResponse {
  id: string
  courseId: string
  userId: string
  userName: string
  rating: number
  createdAt: string
  updatedAt: string
}

export interface CreateCourseRatingRequest {
  rating: number
}

export interface UpdateCourseRatingRequest {
  rating: number
}

export interface CourseFeedbackResponse {
  id: string
  courseId: string
  userId: string
  userName: string
  comment: string
  createdAt: string
  updatedAt: string
}

export interface CreateCourseFeedbackRequest {
  comment: string
}

export interface UpdateCourseFeedbackRequest {
  comment: string
}

