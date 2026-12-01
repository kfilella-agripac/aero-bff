import apiClient from './apiClient'
import type { Zona } from '@/types/common'

export const zonaApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<Zona[]>('/zonas', { params }),

  getById: (id: number) =>
    apiClient.get<Zona>(`/zonas/${id}`),

  create: (data: Partial<Zona>) =>
    apiClient.post<Zona>('/zonas', data),

  update: (id: number, data: Partial<Zona>) =>
    apiClient.put<Zona>(`/zonas/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/zonas/${id}`),
}
