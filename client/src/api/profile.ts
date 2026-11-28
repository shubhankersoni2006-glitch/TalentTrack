import apiClient from './client'
import type { ProfileResponse } from '../types'

export const getMyProfile = async (): Promise<ProfileResponse> => {
  const response = await apiClient.get<ProfileResponse>('/Profile/me')
  return response.data
}

export const uploadProfilePicture = async (file: File): Promise<ProfileResponse> => {
  const formData = new FormData()
  formData.append('file', file)

  const response = await apiClient.post<ProfileResponse>('/Profile/picture', formData)
  return response.data
}

export const removeProfilePicture = async (): Promise<void> => {
  await apiClient.delete('/Profile/picture')
}

