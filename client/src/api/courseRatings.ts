import apiClient from './client'
import type { CourseFeedbackResponse, CourseRatingResponse, CreateCourseFeedbackRequest, CreateCourseRatingRequest, UpdateCourseFeedbackRequest, UpdateCourseRatingRequest } from '../types'

export const createCourseRating = async (courseId: string, data: CreateCourseRatingRequest): Promise<CourseRatingResponse> => {
  const response = await apiClient.post<CourseRatingResponse>(`/CourseRating/${courseId}`, data)
  return response.data
}

export const updateCourseRating = async (courseId: string, data: UpdateCourseRatingRequest): Promise<CourseRatingResponse> => {
  const response = await apiClient.put<CourseRatingResponse>(`/CourseRating/${courseId}`, data)
  return response.data
}

export const getCourseAverageRating = async (courseId: string): Promise<number> => {
  const response = await apiClient.get<number>(`/CourseRating/${courseId}/average`)
  return response.data
}

export const getCourseRatings = async (courseId: string): Promise<CourseRatingResponse[]> => {
  const response = await apiClient.get<CourseRatingResponse[]>(`/CourseRating/${courseId}`)
  return response.data
}

export const getMyCourseRating = async (courseId: string): Promise<CourseRatingResponse | null> => {
  const response = await apiClient.get<CourseRatingResponse | null>(`/CourseRating/${courseId}/me`)
  return response.data
}

export const createCourseFeedback = async (courseId: string, data: CreateCourseFeedbackRequest): Promise<CourseFeedbackResponse> => {
  const response = await apiClient.post<CourseFeedbackResponse>(`/CourseFeedback/${courseId}`, data)
  return response.data
}

export const updateCourseFeedback = async (courseId: string, data: UpdateCourseFeedbackRequest): Promise<CourseFeedbackResponse> => {
  const response = await apiClient.put<CourseFeedbackResponse>(`/CourseFeedback/${courseId}`, data)
  return response.data
}

export const getCourseFeedback = async (courseId: string): Promise<CourseFeedbackResponse[]> => {
  const response = await apiClient.get<CourseFeedbackResponse[]>(`/CourseFeedback/${courseId}`)
  return response.data
}

export const getTrainerCourseFeedback = async (courseId: string): Promise<CourseFeedbackResponse[]> => {
  const response = await apiClient.get<CourseFeedbackResponse[]>(`/CourseFeedback/${courseId}/trainer`)
  return response.data
}
