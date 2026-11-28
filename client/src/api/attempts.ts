import apiClient from './client'
import type { AttemptResponse, StartAttemptRequest, SubmitAnswerRequest } from '../types'

export const startAttempt = async (data: StartAttemptRequest): Promise<AttemptResponse> => {
  const response = await apiClient.post<AttemptResponse>('/Attempt/start', data)
  return response.data
}

export const submitAnswer = async (data: SubmitAnswerRequest): Promise<AttemptResponse> => {
  const response = await apiClient.post<AttemptResponse>('/Attempt/answer', data)
  return response.data
}
