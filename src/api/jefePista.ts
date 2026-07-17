import apiClient from './apiClient'
import type { User, Pista } from '@/types/common'

// Extend User to represent a JefePista including the populated Pista
export interface JefePista extends User {
  pista?: Pista
  password?: string
}

export const jefePistaApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<JefePista[]>('/jefes-pista', { params }),

  getById: (id: number) =>
    apiClient.get<JefePista>(`/jefes-pista/${id}`),

  create: (data: Partial<JefePista>) =>
    apiClient.post<JefePista>('/jefes-pista', data),

  update: (id: number, data: Partial<JefePista>) =>
    apiClient.put<JefePista>(`/jefes-pista/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/jefes-pista/${id}`),
}
