import apiClient from './client'
import type { Zona } from '@/types/common'

export const zonaApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<Zona[]>('/zonas', { params }),

  getById: (id: number) =>
    apiClient.get<Zona>(`/zonas/${id}`),
}
