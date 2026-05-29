import apiClient from './apiClient'

export interface SettingsResponse {
  success: boolean
  data: Record<string, any>
}

export const settingsApi = {
  getAll() {
    return apiClient.get<SettingsResponse>('/settings')
  },

  update(key: string, value: any) {
    return apiClient.put<{ success: boolean; data: { key: string; value: any } }>(`/settings/${key}`, { value })
  },
}
