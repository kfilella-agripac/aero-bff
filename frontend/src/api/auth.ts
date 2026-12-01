import apiClient from './apiClient'
import type { LoginRequest, LoginResponse } from '@/types/api'

export const authApi = {
  login: (credentials: LoginRequest) =>
    apiClient.post<LoginResponse>('/login', credentials),

  logout: () =>
    apiClient.post('/logout'),

  me: () =>
    apiClient.get('/me'),
}
