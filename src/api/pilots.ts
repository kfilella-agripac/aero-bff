import apiClient from './client'
import type { Pilot, PilotDocumentValidation } from '@/types/pilot'

export const pilotsApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<Pilot[]>('/pilotos', { params }),

  getById: (id: number) =>
    apiClient.get<Pilot>(`/pilotos/${id}`),

  create: (data: any) =>
    apiClient.post<Pilot>('/pilotos', data),

  update: (id: number, data: any) =>
    apiClient.put<Pilot>(`/pilotos/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/pilotos/${id}`),

  validateDocuments: (id: number) =>
    apiClient.get<PilotDocumentValidation>(`/pilotos/${id}/validate-documents`),

  getAvailableForAircraft: (aeronaveId: number) =>
    apiClient.get<Pilot[]>(`/pilotos/available-for-aircraft/${aeronaveId}`),
}
