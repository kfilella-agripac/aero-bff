import apiClient from './apiClient'
import type { Sector } from '@/types/common'

export const sectorsApi = {
  getAll: () => apiClient.get<Sector[]>('/sectors'),
}
