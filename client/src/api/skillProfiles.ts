import apiClient from './client'

export interface SkillProfileResponse {
  skillName: string
  proficiencyScore: number
  lastUpdatedAt: string
}

export const getMySkillProfiles = async (): Promise<SkillProfileResponse[]> => {
  const response = await apiClient.get<SkillProfileResponse[]>('/SkillProfile/me')
  return response.data
}
