import type { User } from '@/types/common'
import type {
  FumigationOrder,
  FumigationOrderFilters,
  FumigationOrderProductInput,
} from '@/types/fumigationOrder'

export const MAX_SIGNATURE_BYTES = 2 * 1024 * 1024

export function dateOnly(value?: string | Date | null): string {
  if (!value) return ''
  if (typeof value === 'string') return value.slice(0, 10)
  const year = value.getFullYear()
  const month = String(value.getMonth() + 1).padStart(2, '0')
  const day = String(value.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseLocalDate(value?: string | null): Date | null {
  if (!value) return null
  const [year, month, day] = dateOnly(value).split('-').map(Number)
  return year && month && day ? new Date(year, month - 1, day) : null
}

export function calculateQuantity(dose: number, hectares: number): number {
  return Number((Number(dose || 0) * Number(hectares || 0)).toFixed(2))
}

export function sequenceProducts(
  products: Array<Omit<FumigationOrderProductInput, 'sequence'> & { sequence?: number }>,
): FumigationOrderProductInput[] {
  return products.map((product, index) => ({
    product_id: Number(product.product_id),
    sequence: index + 1,
    dose: Number(product.dose),
    hectares: Number(product.hectares),
  }))
}

export function canMutateOrder(order: FumigationOrder, user: User | null): boolean {
  return !!user && (user.role === 'admin' || order.created_by_user_id === user.id)
}

export function dataUrlByteSize(dataUrl: string): number {
  const payload = dataUrl.split(',')[1] || ''
  const padding = (payload.match(/=*$/)?.[0].length ?? 0)
  return Math.max(0, Math.floor((payload.length * 3) / 4) - padding)
}

export function resolveApiAssetUrl(
  value?: string | null,
  apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
): string {
  if (!value || /^(https?:|data:|blob:)/i.test(value)) return value || ''

  try {
    const apiOrigin = new URL(apiBaseUrl).origin
    return new URL(value.startsWith('/') ? value : `/${value}`, apiOrigin).toString()
  } catch {
    return value
  }
}

export function normalizeLaravelErrors(error: any): Record<string, string> {
  const raw = error?.response?.data?.errors || {}
  return Object.fromEntries(
    Object.entries(raw).map(([field, messages]) => [
      field,
      Array.isArray(messages) ? String(messages[0] || '') : String(messages),
    ]),
  )
}

const filterKeys: Array<keyof FumigationOrderFilters> = [
  'search', 'code', 'order_date_from', 'order_date_to', 'application_date_from',
  'application_date_to', 'cliente_id', 'finca_id', 'zona_id', 'sector_id',
  'finca_sector_id', 'product_id', 'created_by_user_id', 'planning_status',
  'page', 'per_page', 'sort_field', 'sort_order',
]

export function filtersToQuery(filters: Partial<FumigationOrderFilters>): Record<string, string> {
  const query: Record<string, string> = {}
  filterKeys.forEach((key) => {
    const value = filters[key]
    if (value !== undefined && value !== null && value !== '') query[key] = String(value)
  })
  return query
}

export function queryToFilters(query: Record<string, unknown>): FumigationOrderFilters {
  const numberValue = (key: string) => {
    const parsed = Number(Array.isArray(query[key]) ? query[key][0] : query[key])
    return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined
  }
  const stringValue = (key: string) => {
    const value = Array.isArray(query[key]) ? query[key][0] : query[key]
    return typeof value === 'string' && value ? value : undefined
  }
  const sortField = stringValue('sort_field') as FumigationOrderFilters['sort_field']
  const sortOrder = stringValue('sort_order') as FumigationOrderFilters['sort_order']
  return {
    search: stringValue('search'), code: numberValue('code'),
    order_date_from: stringValue('order_date_from'), order_date_to: stringValue('order_date_to'),
    application_date_from: stringValue('application_date_from'), application_date_to: stringValue('application_date_to'),
    cliente_id: numberValue('cliente_id'), finca_id: numberValue('finca_id'), zona_id: numberValue('zona_id'),
    sector_id: numberValue('sector_id'), finca_sector_id: numberValue('finca_sector_id'),
    product_id: numberValue('product_id'), created_by_user_id: numberValue('created_by_user_id'),
    planning_status: stringValue('planning_status') as FumigationOrderFilters['planning_status'],
    page: numberValue('page') || 1, per_page: numberValue('per_page') || 20,
    sort_field: ['code', 'order_date', 'application_date', 'hectares', 'finca', 'zona'].includes(sortField) ? sortField : 'application_date',
    sort_order: sortOrder === 'asc' ? 'asc' : 'desc',
  }
}
