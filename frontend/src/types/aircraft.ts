// Aircraft-related types

export interface Aircraft {
  id: number
  name: string
  model: string
  aircraft_type: 'cessna' | 'thrush'
  registration: string
  registration_issued_date?: string
  registration_expiry_date?: string
  registration_status: 'active' | 'expired' | 'suspended' | 'pending'
  insurance_expiry_date?: string
  last_maintenance_date?: string
  tacometro: number
  motor_hora?: number | null
  horas_vuelo?: number | string | null
  fuel_cap: number
  water_cap: number
  mixture_cap: number
  arranques?: number
  vuelos?: number
  fuselaje?: string
  helice?: string
  acumulados_fecha_corte?: string | null
  acumulados_inicializados_at?: string | null
  operational_reports_count?: number
  deleted_at?: string | null
  created_at: string
  updated_at: string
}

export interface AircraftDocumentValidation {
  aircraft_id: number
  aircraft_name: string
  registration: string
  registration_issued_date?: string
  registration_expiry_date?: string
  registration_status: string
  has_valid_registration: boolean
  days_until_expiry?: number
  computed_status: string
  insurance_expiry_date?: string
  last_maintenance_date?: string
  urgency: 'ok' | 'warning' | 'critical'
  message: string
}
