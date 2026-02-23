// API-related types

export type UserRole = 'piloto' | 'mecanico' | 'admin'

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
