import apiClient from './client'
import type { ModuleResponse, CreateModuleRequest } from '../types'

export const getModulesByCourse = async (courseId: string): Promise<ModuleResponse[]> => {
  const response = await apiClient.get<ModuleResponse[]>(`/course/${courseId}/module`)
  return response.data
}

export const createModule = async (courseId: string, data: CreateModuleRequest): Promise<ModuleResponse> => {
  const response = await apiClient.post<ModuleResponse>(`/course/${courseId}/module`, data)
  return response.data
}

export const deleteModule = async (courseId: string, moduleId: string): Promise<void> => {
  await apiClient.delete(`/course/${courseId}/module/${moduleId}`)
}