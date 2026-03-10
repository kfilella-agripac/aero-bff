import apiClient from './apiClient'
import type { Farm } from '@/types/common'

export const fincasApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<Farm[]>('/fincas', { params }),

  getById: (id: number) =>
    apiClient.get<Farm>(`/fincas/${id}`),

  create: (data: Partial<Farm>) =>
    apiClient.post<Farm>('/fincas', data),

  update: (id: number, data: Partial<Farm>) =>
    apiClient.put<Farm>(`/fincas/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/fincas/${id}`),
}
