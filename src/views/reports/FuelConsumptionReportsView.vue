<template>
  <div class="fuel-reports p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-800">Reporte de Consumo de Combustible</h1>
        <p class="text-slate-600 mt-1">Análisis de horas de vuelo y consumo estimado de galones</p>
      </div>

      <div class="flex gap-2">
        <Button
          label="Exportar Excel"
          icon="pi pi-file-excel"
          severity="success"
          @click="exportExcel"
          :loading="loading"
        />
        <Button
          label="Exportar PDF"
          icon="pi pi-file-pdf"
          severity="danger"
          @click="exportPDF"
          :loading="loading || exportingPdf"
        />
      </div>
    </div>

    <!-- Filters -->
    <Card class="mb-6 shadow-sm">
      <template #content>
        <div class="space-y-6">
          <!-- Date Section -->
          <div>
            <label class="text-sm font-semibold text-slate-700 mb-2 block">Selección de Periodo</label>
            <DateRangeSelector v-model="filters" @apply="loadData" />
          </div>

          <!-- Entity Filters Section -->
          <div class="pt-4 border-t border-slate-100">
            <label class="text-sm font-semibold text-slate-700 mb-3 block">Filtros Adicionales</label>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
              <div class="flex flex-col gap-2">
                <label class="text-xs font-medium text-slate-500 uppercase">Pilotos</label>
                <MultiSelect
                  v-model="filters.piloto_ids"
                  :options="options.pilots"
                  optionLabel="name"
                  optionValue="id"
                  placeholder="Todos los Pilotos"
                  class="w-full p-fluid p-inputtext-sm"
                  display="chip"
                  filter
                  @change="() => loadData()"
                />
              </div>

              <div class="flex flex-col gap-2">
                <label class="text-xs font-medium text-slate-500 uppercase">Aeronaves</label>
                <MultiSelect
                  v-model="filters.aeronave_ids"
                  :options="aircraftOptions"
                  optionLabel="label"
                  optionValue="id"
                  placeholder="Todas las Aeronaves"
                  class="w-full p-fluid p-inputtext-sm"
                  display="chip"
                  filter
                  @change="() => loadData()"
                />
              </div>

              <div class="flex flex-col gap-2">
                <label class="text-xs font-medium text-slate-500 uppercase">Pistas</label>
                <MultiSelect
                  v-model="filters.pista_ids"
                  :options="options.pistas"
                  optionLabel="name"
                  optionValue="id"
                  placeholder="Todas las Pistas"
                  class="w-full p-fluid p-inputtext-sm"
                  display="chip"
                  filter
                  @change="() => loadData()"
                />
              </div>

              <div class="flex flex-col gap-2">
                <label class="text-xs font-medium text-slate-500 uppercase">Clientes</label>
                <MultiSelect
                  v-model="filters.cliente_ids"
                  :options="options.clients"
                  optionLabel="name"
                  optionValue="id"
                  placeholder="Todos los Clientes"
                  class="w-full p-fluid p-inputtext-sm"
                  display="chip"
                  filter
                  @change="() => loadData()"
                />
              </div>

              <div class="flex flex-col gap-2">
                <label class="text-xs font-medium text-slate-500 uppercase">Fincas</label>
                <MultiSelect
                  v-model="filters.finca_ids"
                  :options="options.fincas"
                  optionLabel="name"
                  optionValue="id"
                  placeholder="Todas las Fincas"
                  class="w-full p-fluid p-inputtext-sm"
                  display="chip"
                  filter
                  @change="() => loadData()"
                />
              </div>

              <div class="flex flex-col gap-2">
                <label class="text-xs font-medium text-slate-500 uppercase">Zonas</label>
                <MultiSelect
                  v-model="filters.zona_ids"
                  :options="options.zonas"
                  optionLabel="name"
                  optionValue="id"
                  placeholder="Todas las Zonas"
                  class="w-full p-fluid p-inputtext-sm"
                  display="chip"
                  filter
                  @change="() => loadData()"
                />
              </div>
            </div>
          </div>
        </div>
      </template>
    </Card>

    <!-- Content / KPIs -->
    <div v-if="loading" class="flex items-center justify-center py-12">
      <ProgressSpinner style="width: 50px; height: 50px" />
    </div>

    <div v-else class="space-y-6">
      <!-- KPI Cards -->
      <div class="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div class="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-slate-500 text-sm font-semibold uppercase tracking-wider">Total Vuelos</span>
            <i class="pi pi-send text-blue-500 text-xl"></i>
          </div>
          <div class="text-3xl font-bold text-slate-800 mt-4">
            {{ summary.total_flights }}
          </div>
        </div>

        <div class="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-slate-500 text-sm font-semibold uppercase tracking-wider">Horas Tacómetro</span>
            <i class="pi pi-clock text-green-500 text-xl"></i>
          </div>
          <div class="text-3xl font-bold text-slate-800 mt-4">
            {{ formatHours(summary.total_hours) }}
          </div>
        </div>

        <div class="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-slate-500 text-sm font-semibold uppercase tracking-wider">Consumo Thrush</span>
            <span class="text-xs font-semibold text-slate-400">@{{ rates.thrush }} gal/h</span>
          </div>
          <div class="text-3xl font-bold text-orange-600 mt-4">
            {{ formatGallons(summary.thrush_fuel_gallons) }}
          </div>
        </div>

        <div class="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-slate-500 text-sm font-semibold uppercase tracking-wider">Consumo Cessna</span>
            <span class="text-xs font-semibold text-slate-400">@{{ rates.cessna }} gal/h</span>
          </div>
          <div class="text-3xl font-bold text-teal-600 mt-4">
            {{ formatGallons(summary.cessna_fuel_gallons) }}
          </div>
        </div>

        <div class="bg-blue-50 rounded-xl border border-blue-200 p-6 flex flex-col justify-between shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-blue-700 text-sm font-semibold uppercase tracking-wider">Consumo Total</span>
            <i class="pi pi-bolt text-blue-600 text-xl"></i>
          </div>
          <div class="text-3xl font-bold text-blue-700 mt-4">
            {{ formatGallons(summary.total_fuel_gallons) }}
          </div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Consumption by Pilot -->
        <Card class="shadow-sm">
          <template #title>Consumo por Piloto (gal)</template>
          <template #content>
            <div class="h-[280px]">
              <Bar v-if="pilotChartData" ref="pilotChartRef" :data="pilotChartData" :options="chartOptions" />
              <div v-else class="flex items-center justify-center h-full text-slate-400">No hay datos</div>
            </div>
          </template>
        </Card>

        <!-- Consumption by Aircraft -->
        <Card class="shadow-sm">
          <template #title>Consumo por Aeronave (gal)</template>
          <template #content>
            <div class="h-[280px]">
              <Bar v-if="aircraftChartData" ref="aircraftChartRef" :data="aircraftChartData" :options="chartOptions" />
              <div v-else class="flex items-center justify-center h-full text-slate-400">No hay datos</div>
            </div>
          </template>
        </Card>

        <!-- Consumption by Client -->
        <Card class="shadow-sm">
          <template #title>Consumo por Cliente (gal)</template>
          <template #content>
            <div class="h-[280px]">
              <Bar v-if="clientChartData" ref="clientChartRef" :data="clientChartData" :options="chartOptions" />
              <div v-else class="flex items-center justify-center h-full text-slate-400">No hay datos</div>
            </div>
          </template>
        </Card>
      </div>

      <!-- Detail Table -->
      <Card class="shadow-md">
        <template #title>Detalle de Vuelos y Consumos</template>
        <template #content>
          <DataTable
            :value="flights"
            stripedRows
            paginator
            :rows="15"
            :rowsPerPageOptions="[10, 15, 30, 50, 100]"
            class="text-sm"
            responsiveLayout="scroll"
          >
            <Column field="scheduled_date" header="Fecha" sortable style="min-width: 100px">
              <template #body="{ data }">
                {{ formatDate(data.scheduled_date) }}
              </template>
            </Column>
            <Column field="schedule_code" header="Código" sortable style="min-width: 110px"></Column>
            <Column field="aeronave_name" header="Aeronave" sortable style="min-width: 130px">
              <template #body="{ data }">
                {{ data.aeronave_name }} ({{ data.aeronave_registration }})
              </template>
            </Column>
            <Column field="aircraft_type" header="Tipo" sortable style="min-width: 100px">
              <template #body="{ data }">
                <span class="capitalize">{{ data.aircraft_type }}</span>
              </template>
            </Column>
            <Column field="piloto_name" header="Piloto" sortable style="min-width: 140px"></Column>
            <Column field="cliente_name" header="Cliente" sortable style="min-width: 140px"></Column>
            <Column field="pista_name" header="Pista" sortable style="min-width: 120px"></Column>
            <Column field="hours" header="Horas" sortable class="text-right" style="min-width: 90px">
              <template #body="{ data }">
                {{ data.hours.toFixed(2) }} h
              </template>
            </Column>
            <Column field="fuel_gallons" header="Consumo" sortable class="text-right" style="min-width: 110px">
              <template #body="{ data }">
                <span class="font-bold text-slate-800">{{ data.fuel_gallons.toFixed(2) }} gal</span>
              </template>
            </Column>
          </DataTable>
        </template>
      </Card>
    </div>
    <Toast />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useToast } from 'primevue/usetoast'
import { format } from 'date-fns'
import Button from 'primevue/button'
import Card from 'primevue/card'
import MultiSelect from 'primevue/multiselect'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Toast from 'primevue/toast'
import ProgressSpinner from 'primevue/progressspinner'
import DateRangeSelector from '@/components/reports/DateRangeSelector.vue'
import { reportsApi, type FuelConsumptionFlight, type FuelConsumptionSummary } from '@/api/reports'
import { pilotsApi } from '@/api/pilots'
import { aircraftApi } from '@/api/aircraft'
import { clientesApi } from '@/api/clientes'
import { fincasApi } from '@/api/fincas'
import { zonaApi } from '@/api/zonas'
import { pistasApi } from '@/api/pistas'
import { Bar } from 'vue-chartjs'
import { utils, writeFile } from 'xlsx'
import type { Pilot } from '@/types/pilot'
import type { Aircraft } from '@/types/aircraft'
import type { Client, Farm, Zona, Pista } from '@/types/common'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
} from 'chart.js'

// Register Chart.js
ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale)

const toast = useToast()
const loading = ref(false)
const exportingPdf = ref(false)

// Data refs
const flights = ref<FuelConsumptionFlight[]>([])
const summary = ref<FuelConsumptionSummary>({
  total_hours: 0,
  total_flights: 0,
  total_fuel_gallons: 0,
  thrush_fuel_gallons: 0,
  cessna_fuel_gallons: 0
})
const rates = ref({ thrush: 58, cessna: 26 })

// Chart element refs
const pilotChartRef = ref<any>(null)
const aircraftChartRef = ref<any>(null)
const clientChartRef = ref<any>(null)

// Filters State
const filters = ref<any>({
  dateFrom: undefined,
  dateTo: undefined,
  piloto_ids: [],
  aeronave_ids: [],
  cliente_ids: [],
  finca_ids: [],
  zona_ids: [],
  pista_ids: [],
})

const options = reactive({
  pilots: [] as Pilot[],
  aircraft: [] as Aircraft[],
  clients: [] as Client[],
  fincas: [] as Farm[],
  zonas: [] as Zona[],
  pistas: [] as Pista[],
})

const aircraftOptions = computed(() => {
  return (options.aircraft || []).map((a: any) => ({
    ...a,
    label: a.name && a.registration ? `${a.name} (${a.registration})` : (a.name || a.registration || 'Desconocida')
  }))
})

// Chart computed configurations
const rawChartsData = ref<any>({ by_pilot: [], by_aircraft: [], by_client: [] })

const pilotChartData = computed(() => {
  const data = rawChartsData.value.by_pilot
  if (!data || data.length === 0) return null
  return {
    labels: data.map((d: any) => d.name),
    datasets: [{
      label: 'Galones',
      backgroundColor: '#3b82f6',
      data: data.map((d: any) => d.fuel_gallons)
    }]
  }
})

const aircraftChartData = computed(() => {
  const data = rawChartsData.value.by_aircraft
  if (!data || data.length === 0) return null
  return {
    labels: data.map((d: any) => d.name),
    datasets: [{
      label: 'Galones',
      backgroundColor: '#f97316',
      data: data.map((d: any) => d.fuel_gallons)
    }]
  }
})

const clientChartData = computed(() => {
  const data = rawChartsData.value.by_client
  if (!data || data.length === 0) return null
  return {
    labels: data.map((d: any) => d.name),
    datasets: [{
      label: 'Galones',
      backgroundColor: '#10b981',
      data: data.map((d: any) => d.fuel_gallons)
    }]
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    }
  },
  scales: {
    y: {
      beginAtZero: true
    }
  }
}

// Format helpers
function formatHours(hours: number): string {
  return hours.toFixed(2) + ' h'
}

function formatGallons(gal: number): string {
  return gal.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' gal'
}

function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('T')[0].split('-').map(Number)
  return format(new Date(year, month - 1, day), 'dd/MM/yyyy')
}

// Load dynamic selector options
const loadOptions = async () => {
  try {
    const [p, a, c, f, z, pi] = await Promise.all([
      pilotsApi.getAll(),
      aircraftApi.getAll(),
      clientesApi.getAll(),
      fincasApi.getAll(),
      zonaApi.getAll(),
      pistasApi.getAll(),
    ])
    options.pilots = p.data
    options.aircraft = a.data
    options.clients = c.data
    options.fincas = f.data
    options.zonas = z.data
    options.pistas = pi.data
  } catch (error) {
    console.error('Error loading filter options', error)
  }
}

// Load main report data
const loadData = async () => {
  loading.value = true
  try {
    const params: any = {
      piloto_ids: filters.value.piloto_ids,
      aeronave_ids: filters.value.aeronave_ids,
      cliente_ids: filters.value.cliente_ids,
      finca_ids: filters.value.finca_ids,
      zona_ids: filters.value.zona_ids,
      pista_ids: filters.value.pista_ids,
    }

    if (filters.value.dateFrom) {
      params.date_from = format(filters.value.dateFrom, 'yyyy-MM-dd')
    }
    if (filters.value.dateTo) {
      params.date_to = format(filters.value.dateTo, 'yyyy-MM-dd')
    }

    const response = await reportsApi.getFuelConsumption(params)
    const report = response.data.data

    flights.value = report.flights || []
    summary.value = report.summary
    rawChartsData.value = report.charts
    rates.value = response.data.rates
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'No se pudo cargar el reporte de consumo de combustible',
      life: 3000,
    })
  } finally {
    loading.value = false
  }
}

// Export to Excel (.xlsx)
function exportExcel() {
  if (flights.value.length === 0) {
    toast.add({
      severity: 'warn',
      summary: 'Advertencia',
      detail: 'No hay datos para exportar',
      life: 3000,
    })
    return
  }

  // 1. sheet detailing flights
  const flightsRows = flights.value.map(f => ({
    'Fecha': formatDate(f.scheduled_date),
    'Programa': f.schedule_code,
    'Aeronave': f.aeronave_name,
    'Matrícula': f.aeronave_registration,
    'Tipo': f.aircraft_type.toUpperCase(),
    'Piloto': f.piloto_name,
    'Cliente': f.cliente_name,
    'Pista': f.pista_name || 'N/A',
    'Horas': f.hours,
    'Ratio gal/h': f.rate,
    'Consumo (gal)': f.fuel_gallons,
    'Hectáreas': f.hectares
  }))

  // 2. sheet with summary
  const summaryRows = [
    { 'Concepto': 'Total Vuelos', 'Valor': summary.value.total_flights },
    { 'Concepto': 'Total Horas de Vuelo', 'Valor': summary.value.total_hours },
    { 'Concepto': 'Consumo Thrush (gal)', 'Valor': summary.value.thrush_fuel_gallons },
    { 'Concepto': 'Consumo Cessna (gal)', 'Valor': summary.value.cessna_fuel_gallons },
    { 'Concepto': 'Consumo General (gal)', 'Valor': summary.value.total_fuel_gallons }
  ]

  const workbook = utils.book_new()
  const sheetDetail = utils.json_to_sheet(flightsRows)
  const sheetSummary = utils.json_to_sheet(summaryRows)

  utils.book_append_sheet(workbook, sheetSummary, 'RESUMEN')
  utils.book_append_sheet(workbook, sheetDetail, 'DETALLE VUELOS')

  const dateStr = format(new Date(), 'yyyyMMdd')
  writeFile(workbook, `reporte_consumo_combustible_${dateStr}.xlsx`)

  toast.add({
    severity: 'success',
    summary: 'Éxito',
    detail: 'Reporte Excel generado correctamente',
    life: 3000,
  })
}

// Export to PDF
async function exportPDF() {
  exportingPdf.value = true
  try {
    const params: any = {
      piloto_ids: filters.value.piloto_ids,
      aeronave_ids: filters.value.aeronave_ids,
      cliente_ids: filters.value.cliente_ids,
      finca_ids: filters.value.finca_ids,
      zona_ids: filters.value.zona_ids,
      pista_ids: filters.value.pista_ids,
    }

    if (filters.value.dateFrom) {
      params.date_from = format(filters.value.dateFrom, 'yyyy-MM-dd')
    }
    if (filters.value.dateTo) {
      params.date_to = format(filters.value.dateTo, 'yyyy-MM-dd')
    }

    // Capture chart images in base64 if canvas is initialized
    if (pilotChartRef.value?.chart) {
      params.chart_by_pilot = pilotChartRef.value.chart.toBase64Image()
    }
    if (aircraftChartRef.value?.chart) {
      params.chart_by_aircraft = aircraftChartRef.value.chart.toBase64Image()
    }
    if (clientChartRef.value?.chart) {
      params.chart_by_client = clientChartRef.value.chart.toBase64Image()
    }

    const response = await reportsApi.downloadFuelConsumptionPdf(params)
    const blob = new Blob([response.data], { type: 'application/pdf' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `reporte_consumo_combustible_${format(new Date(), 'yyyyMMdd')}.pdf`
    link.click()
    window.URL.revokeObjectURL(url)

    toast.add({
      severity: 'success',
      summary: 'Éxito',
      detail: 'Reporte PDF descargado',
      life: 3000,
    })
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'No se pudo generar el reporte PDF',
      life: 3000,
    })
  } finally {
    exportingPdf.value = false
  }
}

onMounted(() => {
  loadOptions()
  loadData()
})
</script>
