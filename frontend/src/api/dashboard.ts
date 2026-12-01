import apiClient from './apiClient'
import type {
  DashboardOverview,
  ExpiredDocuments,
  ExpiringDocuments,
  WeeklySummary,
} from '@/types/dashboard'

export const dashboardApi = {
  getOverview: () =>
    apiClient.get<DashboardOverview>('/dashboard/overview'),

  getExpiredDocuments: () =>
    apiClient.get<ExpiredDocuments>('/dashboard/expired-documents'),

  getExpiringSoon: (days: number = 30) =>
    apiClient.get<ExpiringDocuments>('/dashboard/expiring-soon', { params: { days } }),

  getWeeklySummary: (year: number, week: number) =>
    apiClient.get<WeeklySummary>(`/dashboard/weekly-summary/${year}/${week}`),
}
