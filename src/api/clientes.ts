import apiClient from './apiClient'
import type { Client } from '@/types/common'

export const clientesApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<Client[]>('/clientes', { params }),

  getById: (id: number) =>
    apiClient.get<Client>(`/clientes/${id}`),

  create: (data: Partial<Client>) =>
    apiClient.post<Client>('/clientes', data),

  update: (id: number, data: Partial<Client>) =>
    apiClient.put<Client>(`/clientes/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/clientes/${id}`),

  restore: (id: number) =>
    apiClient.post(`/clientes/${id}/restore`),

  getDocuments: (id: number) =>
    apiClient.get(`/documents`, {
      params: {
        documentable_type: 'cliente',
        documentable_id: id,
      },
    }),
}
