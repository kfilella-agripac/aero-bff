import { describe, expect, it } from 'vitest'
import type { FuelAnomalyReport } from '@/api/fuelAnomalies'
import { anomalyWorkbookRows, comparisonWidth } from './fuelAnomalies'

const report: FuelAnomalyReport = {
  generated_at: '2026-10-15T10:00:00-05:00',
  filter_labels: { aircraft: 'Todas', runway: 'Todas', fuel: 'Todos' },
  filters: { date_from: '2026-10-01', date_to: '2026-10-15', tolerance_percent: 10, only_anomalies: true },
  summary: { controls_count: 6, anomalies_count: 1, high_count: 1, low_count: 0, balance_mismatch_count: 1, not_evaluable_count: 1, exported_count: 1 },
  comparisons: [{ fuel_type: 'avgas', reference_gph: 26, actual_gph: 29.9, deviation_percent: 15, status: 'high', controls_count: 6, evaluated_count: 5, hours: 10, actual_gallons: 299 }],
  controls: [{
    id: 1, report_number: 'COMB-000124', report_date: '2026-10-14', aeronave_id: 1,
    registration: 'HC-ABC', aircraft_type: 'cessna', pista_name: 'Pista A', pilot_name: 'Piloto', mechanic_name: 'Mecánico',
    fuel_type: 'avgas', hours: 2, reference_gph: 26, actual_gph: 31.2,
    expected_gallons: 52, actual_gallons: 62.4, difference_gallons: 10.4, deviation_percent: 20,
    status: 'high', issues: [], has_balance_mismatch: true, wait_minutes: 12,
    entries: [{
      row_number: 1, flight_id: null, departure_time: '08:00', arrival_time: '10:00',
      consumed_gallons: 62.4, expected_balance_gallons: 60, balance_difference_gallons: 2.4,
      has_balance_mismatch: true, balance_mismatch_reason: 'Lectura física confirmada',
      balance_mismatch_by: 'Responsable', balance_mismatch_at: null,
      load_wait_minutes: 12, load_wait_reason: 'Demora del abastecedor', observations: 'Revisar medición',
    }],
  }],
}

describe('fuel anomaly exports', () => {
  it('exports the applied filters and visible subset while retaining summary scope', () => {
    const rows = anomalyWorkbookRows(report)
    expect(rows.controls).toHaveLength(1)
    expect(rows.summary).toContainEqual({ Concepto: 'Controles analizados', Valor: 6 })
    expect(rows.summary).toContainEqual({ Concepto: 'Controles exportados', Valor: 1 })
    expect(rows.summary).toContainEqual({ Concepto: 'Solo anomalías', Valor: 'Sí' })
    expect(rows.controls[0]['Real GLS']).toBe(62.4)
    expect(rows.controls[0]['Desviación (%)']).toBe(20)
  })

  it('keeps consumption anomalies, balance discrepancies and wait reasons separate', () => {
    const rows = anomalyWorkbookRows(report)
    expect(rows.controls[0].Resultado).toBe('Alto')
    expect(rows.entries[0]['Diferencia de balance GLS']).toBe(2.4)
    expect(rows.entries[0]['Justificación de balance']).toBe('Lectura física confirmada')
    expect(rows.entries[0]['Justificación de espera']).toBe('Demora del abastecedor')
    expect(rows.entries[0]['Espera (min)']).toBe(12)
    expect(rows.entries[0]['Registrada por']).toBe('Responsable')
  })

  it('exports zero as a measured value and missing data as null', () => {
    const snapshot = structuredClone(report)
    Object.assign(snapshot.controls[0], { actual_gallons: 0, actual_gph: 0, deviation_percent: null, status: 'not_evaluable' })
    const row = anomalyWorkbookRows(snapshot).controls[0]
    expect(row['Real GLS']).toBe(0)
    expect(row['Real GLS/h']).toBe(0)
    expect(row['Desviación (%)']).toBeNull()
    expect(row.Resultado).toBe('No evaluable')
  })
})

it('uses the same scale for comparison bars and handles no data', () => {
  expect(comparisonWidth(26, 26, 31.2)).toBe(`${26 / 31.2 * 100}%`)
  expect(comparisonWidth(31.2, 26, 31.2)).toBe('100%')
  expect(comparisonWidth(null, 26, null)).toBe('0%')
  expect(comparisonWidth(0, 26, 0)).toBe('0%')
  expect(comparisonWidth(null, null, null)).toBe('0%')
})
