import apiClient from './client'
import type { Farm } from '@/types/common'

export const farmsApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<Farm[]>('/fincas', { params }),

  getById: (id: number) =>
    apiClient.get<Farm>(`/fincas/${id}`),
}
