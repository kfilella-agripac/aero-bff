import apiClient from './apiClient'
import type { Product, CreateProductDto, UpdateProductDto } from '@/types/product'
import type { PaginatedResponse } from '@/types/api'

export const productsApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<PaginatedResponse<Product> | Product[]>('/products', { params }),

  getById: (id: number) =>
    apiClient.get<Product>(`/products/${id}`),

  create: (data: CreateProductDto) =>
    apiClient.post<Product>('/products', data),

  update: (id: number, data: UpdateProductDto) =>
    apiClient.put<Product>(`/products/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/products/${id}`),

  restore: (id: number) =>
    apiClient.post<Product>(`/products/${id}/restore`),
}
