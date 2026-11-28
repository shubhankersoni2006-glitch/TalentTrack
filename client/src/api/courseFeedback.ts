import apiClient from './client'
import type {
  CourseFeedbackResponse,
  CreateCourseFeedbackRequest,
  UpdateCourseFeedbackRequest,
} from '../types'

export const getCourseFeedback = async (
  courseId: string,
): Promise<CourseFeedbackResponse[]> => {
  const response = await apiClient.get<CourseFeedbackResponse[]>(
    `/CourseFeedback/${courseId}`,
  )

  return response.data
}

export const getTrainerFeedback = async (
  courseId: string,
): Promise<CourseFeedbackResponse[]> => {
  const response = await apiClient.get<CourseFeedbackResponse[]>(
    `/CourseFeedback/${courseId}/trainer`,
  )

  return response.data
}

export const createFeedback = async (
  courseId: string,
  data: CreateCourseFeedbackRequest,
): Promise<CourseFeedbackResponse> => {
  const response = await apiClient.post<CourseFeedbackResponse>(
    `/CourseFeedback/${courseId}`,
    data,
  )

  return response.data
}

export const updateFeedback = async (
  courseId: string,
  data: UpdateCourseFeedbackRequest,
): Promise<CourseFeedbackResponse> => {
  const response = await apiClient.put<CourseFeedbackResponse>(
    `/CourseFeedback/${courseId}`,
    data,
  )

  return response.data
}