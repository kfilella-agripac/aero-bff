import apiClient from './apiClient'

export interface SettingsResponse {
  success: boolean
  data: Record<string, any>
}

export interface CycleFactors {
  abbreviated_cycle_factor: number
  flight_count_factor: number
  formula: string
  rounding: 'half_up'
}

export interface CycleCalculation extends CycleFactors {
  starts: number
  flights: number
  raw_cycle: number
  cycle: number
}

export const settingsApi = {
  getAll() {
    return apiClient.get<SettingsResponse>('/settings')
  },

  update(key: string, value: any) {
    return apiClient.put<{ success: boolean; data: { key: string; value: any } }>(`/settings/${key}`, { value })
  },

  getCycleFactors() {
    return apiClient.get<{ success: boolean; data: CycleFactors }>('/settings/cycle-factors')
  },

  calculateCycle(starts: number, flights: number) {
    return apiClient.post<{ success: boolean; data: CycleCalculation }>('/settings/calculate-cycle', { starts, flights })
  },
}
