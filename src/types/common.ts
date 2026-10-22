// Common types used across the application

export interface Farm {
  id: number
  name: string
  cliente_id: number | null
  location_name: string
  latitude?: number | null
  longitude?: number | null
  has?: number | null
  sap_code?: string
  created_at: string
  updated_at: string
  cliente?: Client | null
}

export interface Pista {
  id: number
  name: string
  sap_code?: string
  location?: string
  description?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Sector {
  id: number
  name: string
  zona_id: number
  sap_code?: string | null
  zona?: Zona | null
  created_at: string
  updated_at: string
}

export interface FincaSector {
  id: number
  name: string
  finca_id: number | null
  has?: number | null
  sap_code?: string
  created_at: string
  updated_at: string
}

export interface Zona {
  id: number
  name: string
  sap_code?: string
  created_at: string
  updated_at: string
}

export interface Client {
  id: number
  name: string
  user_id: number
  created_at: string
  updated_at: string
}

export interface User {
  id: number
  name: string
  email: string
  role: 'piloto' | 'mecanico' | 'admin' | 'jefe_pista' | 'fitosanitario'
  pista_id?: number | null
  pistas?: Array<{ id: number; name: string }>
  pista_ids?: number[]
  created_at?: string
  updated_at?: string
}

export type StatusSeverity = 'success' | 'info' | 'warning' | 'danger'
export type UrgencyLevel = 'ok' | 'medium' | 'high' | 'critical'
