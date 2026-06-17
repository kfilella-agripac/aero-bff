<template>
  <div class="pilot-reports p-6">
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-slate-800">Reporte de Pilotos</h1>
      <p class="text-slate-600 mt-1">Métricas operativas por piloto</p>
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-lg shadow-sm border border-slate-200 p-4 mb-4">
      <DateRangeSelector
        v-model="filters"
        @apply="loadData"
      />
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center py-12">
      <ProgressSpinner style="width: 50px; height: 50px" />
    </div>

    <!-- Content -->
    <div v-else>
      <!-- Summary Table -->
      <Card class="shadow-md">
        <template #title>
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-semibold text-slate-800">Resumen por Piloto</h3>
            <Button 
              icon="pi pi-download" 
              text 
              rounded 
              @click="exportToCSV"
              v-tooltip="'Exportar a CSV'"
            />
          </div>
        </template>
        <template #content>
          <DataTable 
            :value="pilotData" 
            stripedRows 
            class="text-sm"
            paginator
            :rows="10"
            :rowsPerPageOptions="[5, 10, 20, 50]"
          >
            <Column field="name" header="Piloto" sortable></Column>
            <Column field="sap_code" header="Código SAP" sortable></Column>
            <Column field="total_flights" header="Vuelos" sortable></Column>
            <Column field="total_hours" header="Horas" sortable>
              <template #body="{ data }">
                {{ formatHours(data.total_hours) }}
              </template>
            </Column>
            <Column field="total_hectares" header="Hectáreas" sortable>
              <template #body="{ data }">
                {{ formatNumber(data.total_hectares) }}
              </template>
            </Column>
            <Column field="avg_duration" header="Dur. Prom." sortable>
              <template #body="{ data }">
                {{ Math.round(data.avg_duration) }} min
              </template>
            </Column>
            <Column field="aircraft_types_flown" header="Tipos Aeronave" sortable></Column>
            <Column field="last_flight_date" header="Último Vuelo" sortable>
              <template #body="{ data }">
                {{ formatDate(data.last_flight_date) }}
              </template>
            </Column>
          </DataTable>
        </template>
      </Card>
    </div>
  </div>
  <Toast />
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { reportsApi } from '@/api/reports'
import { format } from 'date-fns'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import ProgressSpinner from 'primevue/progressspinner'
import DateRangeSelector from '@/components/reports/DateRangeSelector.vue'
import { useToast } from 'primevue/usetoast'
import Toast from 'primevue/toast'

const toast = useToast()

const filters = ref<{
  dateFrom: Date | undefined
  dateTo: Date | undefined
}>({
  dateFrom: undefined,
  dateTo: undefined,
})

const loading = ref(false)
const pilotData = ref<any[]>([])

function formatHours(hours: number): string {
  return hours.toFixed(2) + 'h'
}

function formatNumber(num: number): string {
  return num.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

async function loadData() {
  loading.value = true
  try {
    const params: any = {}
    if (filters.value.dateFrom) {
      params.date_from = format(filters.value.dateFrom, 'yyyy-MM-dd')
    }
    if (filters.value.dateTo) {
      params.date_to = format(filters.value.dateTo, 'yyyy-MM-dd')
    }

    const response = await reportsApi.getPilotSummary(params)
    pilotData.value = (response.data.data || []).map((item: any) => ({
      ...item,
      total_hours: parseFloat(item.total_hours) || 0,
      total_hectares: parseFloat(item.total_hectares) || 0,
      avg_duration: parseFloat(item.avg_duration) || 0,
    }))
  } catch (err: any) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: err.response?.data?.error?.message || 'Error al cargar datos',
      life: 3000,
    })
  } finally {
    loading.value = false
  }
}

function exportToCSV() {
  const dataToExport = pilotData.value
  if (!dataToExport || dataToExport.length === 0) {
    toast.add({
      severity: 'warn',
      summary: 'Advertencia',
      detail: 'No hay datos para exportar',
      life: 3000,
    })
    return
  }

  const headers = ['Piloto', 'SAP', 'Vuelos', 'Horas', 'Hectáreas', 'Dur. Prom.', 'Tipos', 'Último Vuelo']
  const rows = dataToExport.map(d => [
    d.name,
    d.sap_code,
    d.total_flights,
    d.total_hours.toFixed(2),
    d.total_hectares.toFixed(0),
    Math.round(d.avg_duration),
    d.aircraft_types_flown,
    d.last_flight_date,
  ])

  const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `reporte_pilotos_${format(new Date(), 'yyyy-MM-dd')}.csv`
  a.click()
  window.URL.revokeObjectURL(url)

  toast.add({
    severity: 'success',
    summary: 'Éxito',
    detail: 'Reporte exportado correctamente',
    life: 3000,
  })
}

onMounted(() => {
  loadData()
})
</script>
