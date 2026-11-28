import apiClient from './client'

export interface AssessmentResponse {
  id: string
  title: string
  courseId: string
  questionCount: number
}

export interface CreateAssessmentRequest {
  title: string
  questionIds: string[]
}

export const getAssessmentsByCourse = async (courseId: string): Promise<AssessmentResponse[]> => {
  const response = await apiClient.get<AssessmentResponse[]>(`/course/${courseId}/assessment`)
  return response.data
}

export const createAssessment = async (courseId: string, data: CreateAssessmentRequest): Promise<AssessmentResponse> => {
  const response = await apiClient.post<AssessmentResponse>(`/course/${courseId}/assessment`, data)
  return response.data
}