// Pilot-related types

import type { User } from './common'

export interface PilotLicense {
  id: number
  pilot_id: number
  aircraft_type: 'cessna' | 'thrush'
  issued_date: string
  created_at: string
  updated_at: string
}

export interface PilotMedicalCertificate {
  id: number
  pilot_id: number
  issued_date: string
  expiry_date: string
  created_at: string
  updated_at: string
}

export interface Pilot {
  id: number
  name: string
  user_id: number
  user?: User
  licenses: PilotLicense[]
  medical_certificates?: PilotMedicalCertificate[]
  contract_start_date?: string | null
  deleted_at?: string | null
  created_at: string
  updated_at: string
}

export interface PilotTachometerLimits {
  usage: {
    daily: number
    monthly: number
    yearly: number
  }
  remaining: {
    daily: number
    monthly: number
    yearly: number
  }
  limits: {
    daily: number
    monthly: number
    yearly: number
  }
}

export interface PilotLicenseValidation {
  license_id: number
  aircraft_type: string
  issued_date: string
  is_active: boolean
  urgency: 'ok' | 'warning' | 'critical'
  message: string
}

export interface PilotMedicalCertificateValidation {
  certificate_id: number
  issued_date: string
  expiry_date: string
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
  medical_certificates: PilotMedicalCertificateValidation[]
  has_active_medical_certificate: boolean
  summary: {
    total_licenses: number
    has_medical_certificate: boolean
    is_medical_certificate_active: boolean
  }
  authorized_aircraft_types: string[]
}
