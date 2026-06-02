export interface Product {
  id: number
  name: string
  unit: string
  sap_code?: string | null
  created_at?: string
  updated_at?: string
  deleted_at?: string | null
}

export interface CreateProductDto {
  name: string
  unit: string
  sap_code?: string | null
}

export interface UpdateProductDto {
  name?: string
  unit?: string
  sap_code?: string | null
}
