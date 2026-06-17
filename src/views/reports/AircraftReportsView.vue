<template>
  <div class="aircraft-reports p-6">
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-slate-800">Reporte de Aeronaves</h1>
      <p class="text-slate-600 mt-1">Métricas operativas por aeronave</p>
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-lg shadow-sm border border-slate-200 p-4 mb-4">
      <div class="flex flex-col gap-3">
        <DateRangeSelector
          v-model="filters"
          @apply="loadData"
        />
        
        <div class="flex flex-wrap items-end gap-3 pt-2 border-t border-slate-100">
          <div class="flex-1 min-w-[200px]">
            <label class="block text-xs font-medium text-slate-600 mb-1.5">
              <i class="pi pi-plane mr-1.5"></i>Tipo de Aeronave
            </label>
            <Dropdown 
              v-model="filters.aircraftType" 
              :options="aircraftTypeOptions"
              optionLabel="label"
              optionValue="value"
              placeholder="Todos"
              class="w-full"
              @change="() => loadData()"
            />
          </div>
        </div>
      </div>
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
            <h3 class="text-lg font-semibold text-slate-800">Resumen por Aeronave</h3>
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
            :value="aircraftData" 
            stripedRows 
            class="text-sm"
            paginator
            :rows="10"
            :rowsPerPageOptions="[5, 10, 20, 50]"
          >
            <Column field="name" header="Aeronave" sortable></Column>
            <Column field="registration" header="Registro" sortable></Column>
            <Column field="aircraft_type" header="Tipo" sortable>
              <template #body="{ data }">
                <Tag 
                  :value="data.aircraft_type === 'cessna' ? 'Cessna' : 'Thrush'"
                  :severity="data.aircraft_type === 'cessna' ? 'info' : 'warning'"
                />
              </template>
            </Column>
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
import Tag from 'primevue/tag'
import Button from 'primevue/button'
import Dropdown from 'primevue/dropdown'
import ProgressSpinner from 'primevue/progressspinner'
import DateRangeSelector from '@/components/reports/DateRangeSelector.vue'
import { useToast } from 'primevue/usetoast'
import Toast from 'primevue/toast'

const toast = useToast()

const filters = ref<{
  dateFrom: Date | undefined
  dateTo: Date | undefined
  aircraftType: string | undefined
}>({
  dateFrom: undefined,
  dateTo: undefined,
  aircraftType: undefined,
})

const aircraftTypeOptions = [
  { label: 'Todos', value: undefined },
  { label: 'Cessna', value: 'cessna' },
  { label: 'Thrush', value: 'thrush' },
]

const loading = ref(false)
const aircraftData = ref<any[]>([])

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
    if (filters.value.aircraftType) {
      params.aircraft_type = filters.value.aircraftType
    }

    const response = await reportsApi.getAircraftSummary(params)
    aircraftData.value = (response.data.data || []).map((item: any) => ({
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
  // Simple CSV export
  const dataToExport = aircraftData.value
  if (!dataToExport || dataToExport.length === 0) {
    toast.add({
      severity: 'warn',
      summary: 'Advertencia',
      detail: 'No hay datos para exportar',
      life: 3000,
    })
    return
  }

  const headers = ['Aeronave', 'Registro', 'Tipo', 'Vuelos', 'Horas', 'Hectáreas', 'Dur. Prom.', 'Último Vuelo']
  const rows = dataToExport.map(d => [
    d.name,
    d.registration,
    d.aircraft_type,
    d.total_flights,
    d.total_hours.toFixed(2),
    d.total_hectares.toFixed(0),
    Math.round(d.avg_duration),
    d.last_flight_date,
  ])

  const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `reporte_aeronaves_${format(new Date(), 'yyyy-MM-dd')}.csv`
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
