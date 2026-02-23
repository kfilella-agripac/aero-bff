// Dashboard-related types

export interface DashboardOverview {
  total_pilots: number
  total_aircraft: number
  flights_this_week: number
  flights_today: number
  flights_completed_today: number
  expired_pilot_licenses: number
  expired_aircraft_registrations: number
  critical_alerts: number
}

export interface ExpiredPilotLicense {
  type: 'pilot_license'
  pilot_name: string
  pilot_id: number
  license_number: string
  aircraft_type: string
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
  pilot_licenses: ExpiredPilotLicense[]
  aircraft_registrations: ExpiredAircraftRegistration[]
  total_expired: number
}

export interface ExpiringPilotLicense {
  type: 'pilot_license'
  pilot_name: string
  pilot_id: number
  license_number: string
  aircraft_type: string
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
  pilot_licenses: ExpiringPilotLicense[]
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
