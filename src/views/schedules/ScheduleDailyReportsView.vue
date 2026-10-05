<template>
  <div class="p-6 space-y-6">
    <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Reportes Diarios</h1>
        <p class="text-slate-600 mt-1">Reportes de vuelo diarios asociados al horario seleccionado</p>
      </div>
      <div class="flex items-center gap-3">
        <Button
          label="Horarios"
          icon="pi pi-arrow-left"
          outlined
          @click="router.push('/schedules/weekly')"
        />
        <Button
          label="Refrescar"
          icon="pi pi-refresh"
          outlined
          :loading="vuelosDiaQuery.isFetching.value"
          @click="vuelosDiaQuery.refetch()"
        />
      </div>
    </div>

    <div v-if="vuelosDiaQuery.isLoading.value" class="bg-white rounded-xl border border-slate-200 p-6">
      <Skeleton height="220px" borderRadius="12px" />
    </div>

    <div v-else-if="vuelosDiaQuery.isError.value" class="bg-white rounded-xl border border-red-200 py-12 text-center">
      <i class="pi pi-exclamation-circle text-5xl text-red-300 mb-4 block"></i>
      <h2 class="text-xl font-bold text-slate-800 mb-2">No se pudieron cargar los reportes</h2>
      <p class="text-slate-600 mb-6">{{ errorMessage }}</p>
      <Button label="Reintentar" icon="pi pi-refresh" @click="vuelosDiaQuery.refetch()" />
    </div>

    <template v-else>
      <div class="bg-white rounded-xl border border-slate-200 p-5">
        <div class="flex items-center gap-2 mb-4">
          <i class="pi pi-calendar text-blue-600"></i>
          <h2 class="text-lg font-bold text-slate-800">Horario</h2>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div v-for="item in scheduleSummaryItems" :key="item.label" class="min-w-0">
            <p class="text-xs font-semibold text-slate-500 uppercase">{{ item.label }}</p>
            <p class="mt-1 font-semibold text-slate-800 truncate">{{ item.value }}</p>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <DataTable
          v-model:expandedRows="expandedRows"
          :value="reports"
          :rows="10"
          :paginator="reports.length > 10"
          responsiveLayout="scroll"
          stripedRows
          class="text-sm"
        >
          <Column expander style="width: 3rem" />
          <Column field="num_vuelo" header="Reporte" sortable>
            <template #body="{ data }">
              <span class="font-semibold text-slate-800">{{ data.num_vuelo || '-' }}</span>
            </template>
          </Column>
          <Column header="Tacómetro">
            <template #body="{ data }">
              <div class="flex flex-col gap-0.5 font-mono text-xs text-slate-700">
                <span>Salida: {{ formatNumber(data.tacometro_salida) }}</span>
                <span>Llegada: {{ formatNumber(data.tacometro_llegada) }}</span>
                <span>Total: {{ formatNumber(data.total_dia) }}</span>
              </div>
            </template>
          </Column>
          <Column header="Mecánico">
            <template #body="{ data }">
              {{ data.mecanico?.name || '-' }}
            </template>
          </Column>
          <Column header="Inspección Mecánico">
            <template #body="{ data }">
              {{ formatDateTime(data['fecha_inspección_mecanico']) }}
            </template>
          </Column>
          <Column header="Inspección Piloto">
            <template #body="{ data }">
              {{ formatDateTime(data['fecha_inspección_piloto']) }}
            </template>
          </Column>
          <Column header="Firmas">
            <template #body="{ data }">
              <div class="flex flex-wrap items-center gap-2">
                <Button
                  v-if="data.firma_mecanico_url"
                  label="Mecánico"
                  icon="pi pi-eye"
                  size="small"
                  outlined
                  :loading="isSignatureLoading(data.id, 'mecanico')"
                  @click="viewSignature(data, 'mecanico')"
                />
                <Tag v-else value="Sin mecánico" severity="secondary" />
                <Button
                  v-if="data.firma_piloto_url"
                  label="Piloto"
                  icon="pi pi-eye"
                  size="small"
                  outlined
                  :loading="isSignatureLoading(data.id, 'piloto')"
                  @click="viewSignature(data, 'piloto')"
                />
                <Tag v-else value="Sin piloto" severity="secondary" />
              </div>
            </template>
          </Column>

          <template #empty>
            <div class="text-center py-12">
              <i class="pi pi-file text-6xl text-slate-300 mb-4 block"></i>
              <p class="text-slate-500 font-medium">No hay reportes de vuelo diarios para este horario</p>
            </div>
          </template>

          <template #expansion="{ data }">
            <div class="p-4 bg-slate-50 border-t border-slate-200">
              <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">
                <div class="bg-white border border-slate-200 rounded-lg p-4 overflow-x-auto">
                  <h3 class="font-bold text-slate-800 mb-3">Record</h3>
                  <table class="w-full text-sm">
                    <thead>
                      <tr class="text-left text-xs uppercase text-slate-500 border-b border-slate-200">
                        <th class="py-2 pr-3">Concepto</th>
                        <th class="py-2 pr-3">Anterior</th>
                        <th class="py-2 pr-3">Día</th>
                        <th class="py-2">Final</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="row in recordRows" :key="row.label" class="border-b border-slate-100 last:border-0">
                        <td class="py-2 pr-3 font-medium text-slate-700">{{ row.label }}</td>
                        <td class="py-2 pr-3 font-mono">{{ formatReportValue(data, row.previous, row.integer) }}</td>
                        <td class="py-2 pr-3 font-mono">{{ formatReportValue(data, row.day, row.integer) }}</td>
                        <td class="py-2 font-mono">{{ formatReportValue(data, row.final, row.integer) }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div class="bg-white border border-slate-200 rounded-lg p-4">
                  <h3 class="font-bold text-slate-800 mb-3">Parámetros de Motor</h3>
                  <div class="space-y-2">
                    <div
                      v-for="row in motorRows"
                      :key="row.label"
                      class="flex items-center justify-between gap-4 border-b border-slate-100 pb-2 last:border-0"
                    >
                      <span class="text-slate-600">{{ row.label }}</span>
                      <span class="font-mono font-semibold text-slate-800">{{ formatReportValue(data, row.field) }}</span>
                    </div>
                  </div>
                </div>

                <div class="bg-white border border-slate-200 rounded-lg p-4">
                  <h3 class="font-bold text-slate-800 mb-3">Observaciones</h3>
                  <div class="space-y-4">
                    <div>
                      <p class="text-xs font-semibold text-slate-500 uppercase mb-1">Reporte de Discrepancia</p>
                      <p class="whitespace-pre-line text-slate-700">{{ data.reporte_discrepancia || '-' }}</p>
                    </div>
                    <div>
                      <p class="text-xs font-semibold text-slate-500 uppercase mb-1">Levantamiento Mecánico</p>
                      <p class="whitespace-pre-line text-slate-700">{{ data.levantamiento_reporte_mecanico || '-' }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </DataTable>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import { format } from 'date-fns'
import Button from 'primevue/button'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import Skeleton from 'primevue/skeleton'
import Tag from 'primevue/tag'
import { vuelosDiaApi } from '@/api/vuelosDia'
import type { VueloDia } from '@/types/vueloDia'

type ReportField = keyof VueloDia

interface RecordRow {
  label: string
  previous: ReportField
  day: ReportField
  final: ReportField
  integer?: boolean
}

interface MotorRow {
  label: string
  field: ReportField
}

const route = useRoute()
const router = useRouter()
const expandedRows = ref<VueloDia[]>([])
const signatureLoading = ref<string | null>(null)

const scheduleId = computed(() => Number(route.params.scheduleId))
const canLoadSchedule = computed(() => Number.isFinite(scheduleId.value) && scheduleId.value > 0)

const vuelosDiaQuery = useQuery({
  queryKey: computed(() => ['vuelos-dia', 'schedule', scheduleId.value]),
  queryFn: async () => {
    const response = await vuelosDiaApi.getBySchedule(scheduleId.value)
    return response.data
  },
  enabled: canLoadSchedule,
  staleTime: 0,
  gcTime: 0,
})

const responseData = computed(() => vuelosDiaQuery.data.value?.data)
const schedule = computed<Record<string, unknown> | null>(() => {
  return (responseData.value?.schedule as unknown as Record<string, unknown>) ?? null
})
const reports = computed(() => responseData.value?.vuelos_dia ?? [])

const recordRows: RecordRow[] = [
  { label: 'Ciclo (Ct\'Disk)', previous: 'hora_anterior', day: 'hora_dia', final: 'hora_final', integer: true },
  { label: 'Horas', previous: 'horas_anterior', day: 'horas_dia', final: 'horas_final' },
  { label: 'Arranques', previous: 'arranques_anterior', day: 'arranques_dia', final: 'arranques_final', integer: true },
  { label: 'Vuelos', previous: 'vuelos_anterior', day: 'vuelos_dia', final: 'vuelos_final', integer: true },
  { label: 'Fuselaje', previous: 'fuselaje_anterior', day: 'fuselaje_dia', final: 'fuselaje_final' },
  { label: 'Hélice', previous: 'helice_anterior', day: 'helice_dia', final: 'helice_final' },
]

const motorRows: MotorRow[] = [
  { label: 'Altura', field: 'motor_altura' },
  { label: 'Temperatura ambiente', field: 'motor_temperatura_ambiente' },
  { label: 'ITT', field: 'motor_itt' },
  { label: 'Torque', field: 'motor_torque' },
  { label: 'NG', field: 'motor_ng' },
  { label: 'Temperatura aceite', field: 'motor_temperatura_aceite' },
  { label: 'Presión aceite', field: 'motor_presion_aceite' },
  { label: 'Presión combustible', field: 'motor_presion_combustible' },
  { label: 'Hora lectura', field: 'motor_hora_lectura' },
]

const scheduleSummaryItems = computed(() => {
  const currentSchedule = schedule.value
  const fincaSector = getRelation(currentSchedule, 'finca_sector') || getRelation(currentSchedule, 'fincaSector')

  return [
    { label: 'Fecha', value: formatDate(getField(currentSchedule, 'scheduled_date')) },
    { label: 'Pista', value: relationName(getRelation(currentSchedule, 'pista')) },
    { label: 'Piloto', value: relationName(getRelation(currentSchedule, 'piloto')) },
    { label: 'Aeronave', value: aircraftLabel(getRelation(currentSchedule, 'aeronave')) },
    { label: 'Finca', value: relationName(getRelation(currentSchedule, 'finca')) },
    { label: 'Sector', value: relationName(fincaSector) },
    { label: 'Zona', value: relationName(getRelation(currentSchedule, 'zona')) },
    { label: 'Hectáreas', value: hectaresLabel(getField(currentSchedule, 'hectares')) },
  ]
})

const errorMessage = computed(() => {
  const error = vuelosDiaQuery.error.value
  return error instanceof Error ? error.message : 'Ha ocurrido un error inesperado al recuperar los datos.'
})

function getField(source: Record<string, unknown> | null, key: string): unknown {
  return source?.[key]
}

function getRelation(source: Record<string, unknown> | null, key: string): unknown {
  return getField(source, key)
}

function relationName(value: unknown): string {
  if (isRecord(value) && typeof value.name === 'string' && value.name.trim()) {
    return value.name
  }

  if (typeof value === 'string' && value.trim()) {
    return value
  }

  return '-'
}

function aircraftLabel(value: unknown): string {
  if (!isRecord(value)) return '-'

  const name = typeof value.name === 'string' ? value.name : ''
  const registration = typeof value.registration === 'string' ? value.registration : ''

  if (name && registration) return `${name} (${registration})`
  return name || registration || '-'
}

function hectaresLabel(value: unknown): string {
  if (value === null || value === undefined || value === '') return '-'
  return `${formatNumber(value)} has`
}

function formatDate(value: unknown): string {
  if (typeof value !== 'string' || !value) return '-'
  const datePart = value.split('T')[0]
  const [year, month, day] = datePart.split('-').map(Number)
  if (!year || !month || !day) return value
  return format(new Date(year, month - 1, day), 'MMM dd, yyyy')
}

function formatDateTime(value: unknown): string {
  if (typeof value !== 'string' || !value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return format(date, 'MMM dd, yyyy HH:mm')
}

function formatNumber(value: unknown, digits = 2): string {
  if (value === null || value === undefined || value === '') return '-'
  const numberValue = Number(value)
  if (!Number.isFinite(numberValue)) return String(value)
  return numberValue.toFixed(digits)
}

function formatReportValue(report: VueloDia, field: ReportField, integer = false): string {
  return formatNumber(report[field], integer ? 0 : 2)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isSignatureLoading(reportId: number, role: 'mecanico' | 'piloto'): boolean {
  return signatureLoading.value === `${reportId}-${role}`
}

async function viewSignature(report: VueloDia, role: 'mecanico' | 'piloto') {
  signatureLoading.value = `${report.id}-${role}`

  try {
    const response = await vuelosDiaApi.getSignature(report.id, role)
    const objectUrl = URL.createObjectURL(response.data)
    window.open(objectUrl, '_blank', 'noopener')
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60000)
  } catch (error) {
    console.error('Error loading signature:', error)
  } finally {
    signatureLoading.value = null
  }
}
</script>
