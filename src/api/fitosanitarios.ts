import apiClient from './apiClient'
import type { User } from '@/types/common'

export interface FitosanitarioInput {
  name: string
  email: string
  password?: string
  password_confirmation?: string
}

export const fitosanitariosApi = {
  getAll: () => apiClient.get<User[]>('/fitosanitarios'),
  create: (data: FitosanitarioInput) => apiClient.post<User>('/fitosanitarios', data),
  update: (id: number, data: FitosanitarioInput) => apiClient.put<User>(`/fitosanitarios/${id}`, data),
  delete: (id: number) => apiClient.delete(`/fitosanitarios/${id}`),
}
