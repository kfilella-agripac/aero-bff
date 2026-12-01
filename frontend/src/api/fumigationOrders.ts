import apiClient from './apiClient'
import type { PaginatedResponse } from '@/types/api'
import type {
  CreateFumigationOrderDto,
  FumigationOrder,
  FumigationOrderFilters,
  UpdateFumigationOrderDto,
} from '@/types/fumigationOrder'

export const fumigationOrdersApi = {
  getAll: (params: Partial<FumigationOrderFilters>) =>
    apiClient.get<PaginatedResponse<FumigationOrder>>('/fumigation-orders', { params }),
  getById: (id: number) => apiClient.get<FumigationOrder>(`/fumigation-orders/${id}`),
  create: (data: CreateFumigationOrderDto) => apiClient.post<FumigationOrder>('/fumigation-orders', data),
  update: (id: number, data: UpdateFumigationOrderDto) =>
    apiClient.put<FumigationOrder>(`/fumigation-orders/${id}`, data),
  delete: (id: number) => apiClient.delete(`/fumigation-orders/${id}`),
  downloadPdf: (id: number) =>
    apiClient.get<Blob>(`/fumigation-orders/${id}/pdf`, { responseType: 'blob' }),
}
