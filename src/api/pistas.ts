import apiClient from './apiClient'
import type { Pista } from '@/types/common'

export const pistasApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<Pista[]>('/pistas', { params }),

  getActive: () =>
    apiClient.get<Pista[]>('/pistas/active'),

  getById: (id: number) =>
    apiClient.get<Pista>(`/pistas/${id}`),

  create: (data: Partial<Pista>) =>
    apiClient.post<Pista>('/pistas', data),

  update: (id: number, data: Partial<Pista>) =>
    apiClient.put<Pista>(`/pistas/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/pistas/${id}`),
}
