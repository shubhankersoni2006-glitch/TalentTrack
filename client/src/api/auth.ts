import apiClient from './client'
import type { AuthResponse, LoginRequest, RegisterRequest } from '../types'

export const login = async (data: LoginRequest): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/Auth/login', data)
  return response.data
}

export const register = async (data: RegisterRequest): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/Auth/register', data)
  return response.data
}

