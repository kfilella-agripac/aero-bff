import apiClient from './apiClient'
import type { Aircraft, AircraftDocumentValidation } from '@/types/aircraft'

export const aircraftApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<Aircraft[]>('/aeronaves', { params }),

  getById: (id: number) =>
    apiClient.get<Aircraft>(`/aeronaves/${id}`),

  create: (data: any) =>
    apiClient.post<Aircraft>('/aeronaves', data),

  update: (id: number, data: any) =>
    apiClient.put<Aircraft>(`/aeronaves/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/aeronaves/${id}`),

  restore: (id: number) =>
    apiClient.post<Aircraft>(`/aeronaves/${id}/restore`),

  forceDelete: (id: number) =>
    apiClient.delete(`/aeronaves/${id}/force`),

  validateDocuments: (id: number) =>
    apiClient.get<AircraftDocumentValidation>(`/aeronaves/${id}/validate-documents`),
}
