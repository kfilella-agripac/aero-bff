import apiClient from './client'
import type { Pista } from '@/types/common'

export const pistasApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<Pista[]>('/pistas', { params }),

  getActive: () =>
    apiClient.get<Pista[]>('/pistas/active'),

  getById: (id: number) =>
    apiClient.get<Pista>(`/pistas/${id}`),
}
