import { describe, expect, it } from 'vitest'
import {
  canMutateOrder,
  calculateQuantity,
  dataUrlByteSize,
  dateOnly,
  filtersToQuery,
  normalizeLaravelErrors,
  parseLocalDate,
  queryToFilters,
  resolveApiAssetUrl,
  sequenceProducts,
} from './fumigationOrders'
import type { FumigationOrder } from '@/types/fumigationOrder'
import type { User } from '@/types/common'

describe('fumigation order helpers', () => {
  it('keeps date-only values independent from UTC conversion', () => {
    expect(dateOnly('2026-08-13T00:00:00.000000Z')).toBe('2026-08-13')
    const parsed = parseLocalDate('2026-08-13T00:00:00.000000Z')!
    expect(parsed.getFullYear()).toBe(2026)
    expect(parsed.getMonth()).toBe(7)
    expect(parsed.getDate()).toBe(13)
    expect(dateOnly(parsed)).toBe('2026-08-13')
  })

  it('calculates previews and regenerates product sequences', () => {
    expect(calculateQuantity(2.125, 32)).toBe(68)
    expect(sequenceProducts([
      { product_id: 8, dose: 2, hectares: 20 },
      { product_id: 5, dose: 1.5, hectares: 10 },
    ])).toEqual([
      { product_id: 8, sequence: 1, dose: 2, hectares: 20 },
      { product_id: 5, sequence: 2, dose: 1.5, hectares: 10 },
    ])
  })

  it('allows mutations only to the author or an admin', () => {
    const order = { created_by_user_id: 7 } as FumigationOrder
    const author = { id: 7, role: 'jefe_pista' } as User
    const other = { id: 8, role: 'jefe_plataforma' } as User
    const admin = { id: 9, role: 'admin' } as User
    expect(canMutateOrder(order, author)).toBe(true)
    expect(canMutateOrder(order, admin)).toBe(true)
    expect(canMutateOrder(order, other)).toBe(false)
    expect(canMutateOrder(order, null)).toBe(false)
  })

  it('serializes and restores supported URL filters with safe defaults', () => {
    const query = filtersToQuery({ search: 'Mundo', finca_id: 12, page: 3, per_page: 50, sort_field: 'code', sort_order: 'asc' })
    expect(query).toEqual({ search: 'Mundo', finca_id: '12', page: '3', per_page: '50', sort_field: 'code', sort_order: 'asc' })
    expect(queryToFilters(query)).toMatchObject({ search: 'Mundo', finca_id: 12, page: 3, per_page: 50, sort_field: 'code', sort_order: 'asc' })
    expect(queryToFilters({ page: '-2', sort_field: 'unsafe' })).toMatchObject({ page: 1, per_page: 20, sort_field: 'application_date', sort_order: 'desc' })
  })

  it('normalizes Laravel errors including product row paths', () => {
    const result = normalizeLaravelErrors({ response: { data: { errors: { hectares: ['Saldo insuficiente'], 'products.0.dose': ['Dosis inválida'] } } } })
    expect(result).toEqual({ hectares: 'Saldo insuficiente', 'products.0.dose': 'Dosis inválida' })
  })

  it('computes the decoded size of a signature data URL', () => {
    expect(dataUrlByteSize('data:image/png;base64,SG9sYQ==')).toBe(4)
    expect(dataUrlByteSize('')).toBe(0)
  })

  it('resolves backend signature paths without altering absolute URLs', () => {
    expect(resolveApiAssetUrl('/storage/signatures/order.png', 'http://localhost:8001/api'))
      .toBe('http://localhost:8001/storage/signatures/order.png')
    expect(resolveApiAssetUrl('storage/signatures/order.png', 'https://api.example.com/api/v1'))
      .toBe('https://api.example.com/storage/signatures/order.png')
    expect(resolveApiAssetUrl('https://cdn.example.com/order.png', 'https://api.example.com/api'))
      .toBe('https://cdn.example.com/order.png')
    expect(resolveApiAssetUrl(null, 'https://api.example.com/api')).toBe('')
  })
})
