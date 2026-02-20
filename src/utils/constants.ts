// Application constants

export const AIRCRAFT_TYPES = {
  CESSNA: 'cessna',
  THRUSH: 'thrush',
} as const

export const SCHEDULE_STATUS = {
  SCHEDULED: 'scheduled',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const

export const USER_ROLES = {
  ADMIN: 'admin',
  PILOT: 'piloto',
  MECHANIC: 'mecanico',
} as const

export const DOCUMENT_STATUS = {
  ACTIVE: 'active',
  EXPIRED: 'expired',
  SUSPENDED: 'suspended',
  PENDING: 'pending',
} as const
