import type { FuelAnomalyReport, FuelAnomalyStatus } from '@/api/fuelAnomalies'

export const anomalyLabels: Record<FuelAnomalyStatus, string> = {
  high: 'Alto', low: 'Bajo', normal: 'Normal', not_evaluable: 'No evaluable',
}
export function anomalySeverity(status: FuelAnomalyStatus): 'danger' | 'warn' | 'success' | 'secondary' {
  return { high: 'danger', low: 'warn', normal: 'success', not_evaluable: 'secondary' }[status] as 'danger' | 'warn' | 'success' | 'secondary'
}
export function comparisonWidth(value: number | null, reference: number | null, actual: number | null): string {
  const maximum = Math.max(reference ?? 0, actual ?? 0)
  return maximum > 0 && value !== null ? `${Math.max(0, value) / maximum * 100}%` : '0%'
}

export function anomalyWorkbookRows(report: FuelAnomalyReport) {
  return {
    summary: [
      { Concepto: 'Desde', Valor: report.filters.date_from },
      { Concepto: 'Hasta', Valor: report.filters.date_to },
      { Concepto: 'Combustible', Valor: report.filter_labels.fuel },
      { Concepto: 'Aeronave', Valor: report.filter_labels.aircraft },
      { Concepto: 'Pista', Valor: report.filter_labels.runway },
      { Concepto: 'Tolerancia (%)', Valor: report.filters.tolerance_percent },
      { Concepto: 'Solo anomalías', Valor: report.filters.only_anomalies ? 'Sí' : 'No' },
      { Concepto: 'Controles analizados', Valor: report.summary.controls_count },
      { Concepto: 'Fuera de rango', Valor: report.summary.anomalies_count },
      { Concepto: 'Con descuadre de balance', Valor: report.summary.balance_mismatch_count },
      { Concepto: 'No evaluables', Valor: report.summary.not_evaluable_count },
      { Concepto: 'Controles exportados', Valor: report.controls.length },
      { Concepto: 'Generado', Valor: report.generated_at },
      { Concepto: 'Cálculo real', Valor: 'Galones consumidos registrados / horas de tacómetro' },
      { Concepto: 'Promedio por combustible', Valor: 'Suma de galones / suma de horas de controles evaluables (ponderado)' },
      { Concepto: 'Referencia', Valor: 'Promedio configurado vigente por tipo de aeronave' },
      { Concepto: 'Resumen', Valor: 'Incluye todos los controles de los filtros, aunque se exporten solo anomalías' },
      { Concepto: 'Espera', Valor: 'Se muestra como contexto; no se suma ni descuenta del consumo registrado' },
    ],
    comparisons: report.comparisons.map(item => ({
      Combustible: item.fuel_type === 'avgas' ? 'AVGas' : 'JP1',
      'Referencia GLS/h': item.reference_gph,
      'Real GLS/h': item.actual_gph,
      'Desviación (%)': item.deviation_percent,
      Resultado: anomalyLabels[item.status],
      'Controles evaluados': item.evaluated_count,
      'Controles totales': item.controls_count,
    })),
    controls: report.controls.map(item => ({
      Control: item.report_number, Fecha: item.report_date, Matrícula: item.registration,
      Pista: item.pista_name, Piloto: item.pilot_name, Mecánico: item.mechanic_name,
      Combustible: item.fuel_type === 'avgas' ? 'AVGas' : 'JP1',
      'Horas TAC': item.hours, 'Referencia GLS/h': item.reference_gph,
      'Real GLS/h': item.actual_gph, 'Esperado GLS': item.expected_gallons,
      'Real GLS': item.actual_gallons, 'Diferencia GLS': item.difference_gallons,
      'Desviación (%)': item.deviation_percent, Resultado: anomalyLabels[item.status],
      'Descuadre de balance': item.has_balance_mismatch ? 'Sí' : 'No',
      'Espera (min)': item.wait_minutes, 'Problemas de datos': item.issues.join(' '),
    })),
    entries: report.controls.flatMap(control => control.entries.map(entry => ({
      Control: control.report_number, Fecha: control.report_date, Registro: entry.row_number,
      Vuelo: entry.flight_id, Salida: entry.departure_time, Llegada: entry.arrival_time,
      'Consumo GLS': entry.consumed_gallons, 'Balance esperado GLS': entry.expected_balance_gallons,
      'Diferencia de balance GLS': entry.balance_difference_gallons,
      'Descuadre de balance': entry.has_balance_mismatch ? 'Sí' : 'No',
      'Justificación de balance': entry.balance_mismatch_reason,
      'Registrada por': entry.balance_mismatch_by, 'Fecha de justificación': entry.balance_mismatch_at,
      'Espera (min)': entry.load_wait_minutes, 'Justificación de espera': entry.load_wait_reason,
      Observaciones: entry.observations,
    }))),
  }
}
