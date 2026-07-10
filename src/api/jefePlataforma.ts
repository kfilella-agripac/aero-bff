import apiClient from './apiClient'
import type { User } from '@/types/common'

// Extend User type to allow password in frontend forms
export interface JefePlataforma extends User {
  password?: string
}

export const jefePlataformaApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<User[]>('/jefes-plataforma', { params }),

  getById: (id: number) =>
    apiClient.get<User>(`/jefes-plataforma/${id}`),

  create: (data: Partial<JefePlataforma>) =>
    apiClient.post<User>('/jefes-plataforma', data),

  update: (id: number, data: Partial<JefePlataforma>) =>
    apiClient.put<User>(`/jefes-plataforma/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/jefes-plataforma/${id}`),
}
