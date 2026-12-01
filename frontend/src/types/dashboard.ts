// Dashboard-related types

export interface DashboardOverview {
  total_pilots: number
  total_aircraft: number
  flights_this_week: number
  flights_today: number
  flights_completed_today: number
  expired_medical_certificates: number
  expired_aircraft_registrations: number
  critical_alerts: number
}

export interface ExpiredMedicalCertificate {
  type: 'medical_certificate'
  pilot_name: string
  pilot_id: number
  expiry_date: string
  days_expired: number
}

export interface ExpiredAircraftRegistration {
  type: 'aircraft_registration'
  aircraft_id: number
  aircraft_name: string
  registration: string
  aircraft_type: string
  expiry_date: string
  days_expired: number
}

export interface ExpiredDocuments {
  medical_certificates: ExpiredMedicalCertificate[]
  aircraft_registrations: ExpiredAircraftRegistration[]
  total_expired: number
}

export interface ExpiringMedicalCertificate {
  type: 'medical_certificate'
  pilot_name: string
  pilot_id: number
  expiry_date: string
  days_until_expiry: number
  urgency: 'critical' | 'high' | 'medium'
}

export interface ExpiringAircraftRegistration {
  type: 'aircraft_registration'
  aircraft_id: number
  aircraft_name: string
  registration: string
  aircraft_type: string
  expiry_date: string
  days_until_expiry: number
  urgency: 'critical' | 'high' | 'medium'
}

export interface ExpiringDocuments {
  medical_certificates: ExpiringMedicalCertificate[]
  aircraft_registrations: ExpiringAircraftRegistration[]
  total_expiring: number
  days: number
}

export interface WeeklySummary {
  week: number
  year: number
  total_schedules: number
  by_date: Record<string, number>
  by_pista: Record<string, number>
  by_status: Record<string, number>
  with_validation_errors: number
  with_validation_warnings: number
  schedules: any[] // FlightSchedule array
}
