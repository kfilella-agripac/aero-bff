// Pilot-related types

import type { User } from './common'

export interface PilotLicense {
  id: number
  pilot_id: number
  license_number: string
  aircraft_type: 'cessna' | 'thrush'
  aircraft_model: string
  issued_date: string
  expiry_date: string
  status: 'active' | 'expired' | 'suspended'
  photo_url?: string
  created_at: string
  updated_at: string
}

export interface Pilot {
  id: number
  name: string
  user_id: number
  user?: User
  licenses: PilotLicense[]
  deleted_at?: string | null
  created_at: string
  updated_at: string
}

export interface PilotLicenseValidation {
  license_id: number
  license_number: string
  aircraft_type: string
  aircraft_model: string
  issued_date: string
  expiry_date: string
  status: string
  is_active: boolean
  is_expired: boolean
  days_until_expiry: number
  urgency: 'ok' | 'warning' | 'critical'
  message: string
}

export interface PilotDocumentValidation {
  pilot_id: number
  pilot_name: string
  licenses: PilotLicenseValidation[]
  summary: {
    total_licenses: number
    active_licenses: number
    expired_licenses: number
    expiring_soon: number
  }
  authorized_aircraft_types: string[]
}
