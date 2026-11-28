import apiClient from './client'
import type { CourseResponse, CreateCourseRequest } from '../types'

export const getAllCourses = async (): Promise<CourseResponse[]> => {
  const response = await apiClient.get<CourseResponse[]>('/Course')
  return response.data
}

export const getMyEnrolledCourses = async (): Promise<CourseResponse[]> => {
  const response = await apiClient.get<CourseResponse[]>('/Enrollment/me')
  return response.data
}

export const getCourseById = async (id: string): Promise<CourseResponse> => {
  const response = await apiClient.get<CourseResponse>(`/Course/${id}`)
  return response.data
}

export const createCourse = async (data: CreateCourseRequest): Promise<CourseResponse> => {
  const response = await apiClient.post<CourseResponse>('/Course', data)
  return response.data
}

export const deleteCourse = async (id: string): Promise<void> => {
  await apiClient.delete(`/Course/${id}`)
}

export const enrollCourse = async (courseId: string): Promise<void> => {
  await apiClient.post('/Enrollment', courseId)
}

export const getTraineeCounts = async (): Promise<{ coursesEnrolledCount: number; assessmentsTakenCount: number }> => {
  const response = await apiClient.get('/Enrollment/me/counts')
  return response.data
}