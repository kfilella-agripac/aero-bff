import apiClient from './apiClient'
import type { Product } from '@/types/product'

export const productsApi = {
  getAll: (params?: Record<string, any>) =>
    apiClient.get<Product[]>('/products', { params }),

  getById: (id: number) =>
    apiClient.get<Product>(`/products/${id}`),
}
