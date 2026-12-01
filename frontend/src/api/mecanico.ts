import apiClient from './apiClient'

export interface Mecanico {
  id: number
  user_id: number
  name: string
  created_at?: string
  updated_at?: string
  user?: {
    id: number
    name: string
    email: string
    role?: string
  }
}

export interface CreateMecanicoPayload {
  name: string
  email: string
  password?: string
}

export interface UpdateMecanicoPayload {
  name: string
  email?: string
  password?: string
}

export const mecanicoApi = {
  getAll: () => apiClient.get<Mecanico[]>('/mecanicos'),
  getById: (id: number) => apiClient.get<Mecanico>(`/mecanicos/${id}`),
  create: (data: CreateMecanicoPayload) => apiClient.post<Mecanico>('/mecanicos', data),
  update: (id: number, data: UpdateMecanicoPayload) => apiClient.put<Mecanico>(`/mecanicos/${id}`, data),
  delete: (id: number) => apiClient.delete(`/mecanicos/${id}`)
}
