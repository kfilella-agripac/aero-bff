import apiClient from './apiClient'
import type { FincaSector } from '@/types/common'

export const fincaSectorsApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<FincaSector[]>('/finca-sectors', { params }),

  getForFinca: (fincaId: number) =>
    apiClient.get<FincaSector[]>(`/fincas/${fincaId}/sectors`),

  getById: (id: number) =>
    apiClient.get<FincaSector>(`/finca-sectors/${id}`),

  create: (data: Partial<FincaSector>) =>
    apiClient.post<FincaSector>('/finca-sectors', data),

  update: (id: number, data: Partial<FincaSector>) =>
    apiClient.put<FincaSector>(`/finca-sectors/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/finca-sectors/${id}`),
}
