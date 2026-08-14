// API-related types

export type UserRole = 'piloto' | 'mecanico' | 'admin' | 'jefe_plataforma' | 'jefe_pista'

export interface ApiError {
  message: string
  errors?: Record<string, string[]>
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  user: {
    id: number
    name: string
    email: string
    role: UserRole
  }
  api_token: string
  role: UserRole
}

export interface ApiResponse<T> {
  data?: T
  message?: string
  success?: boolean
  error?: ApiError
}

export interface PaginatedResponse<T> {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
  from?: number
  to?: number
}
