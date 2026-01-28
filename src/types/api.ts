// API-related types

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
    role: string
  }
  api_token: string
  role: string
}

export interface ApiResponse<T> {
  data?: T
  message?: string
  success?: boolean
  error?: ApiError
}
