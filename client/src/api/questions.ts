import apiClient from './client'
import type { QuestionResponse, CreateQuestionRequest } from '../types'

export const getQuestionsByModule = async (moduleId: string): Promise<QuestionResponse[]> => {
  const response = await apiClient.get<QuestionResponse[]>(`/module/${moduleId}/question`)
  return response.data
}

export const createQuestion = async (moduleId: string, data: CreateQuestionRequest): Promise<QuestionResponse> => {
  const response = await apiClient.post<QuestionResponse>(`/module/${moduleId}/question`, data)
  return response.data
}

export const deleteQuestion = async (moduleId: string, questionId: string): Promise<void> => {
  await apiClient.delete(`/module/${moduleId}/question/${questionId}`)
}
export interface GenerateQuestionRequest {
  topic: string
  difficulty: string
  skillId: string
}

export interface GeneratedQuestionResponse {
  text: string
  options: { text: string; isCorrect: boolean }[]
}

export const generateQuestion = async (moduleId: string, data: GenerateQuestionRequest): Promise<GeneratedQuestionResponse> => {
  const response = await apiClient.post<GeneratedQuestionResponse>(`/module/${moduleId}/question/generate`, data)
  return response.data
}
