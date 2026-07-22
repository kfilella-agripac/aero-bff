<template>
  <div class="planning-report p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-800">Reporte de Planificación</h1>
        <p class="text-slate-600 mt-1">Análisis de vuelos planificados y proyección de hectáreas</p>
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

    <!-- Content to Export to PDF -->
    <div id="report-content" class="space-y-12 p-2">
      <!-- ACCUMULATED SECTION -->
      <section class="space-y-8">
        <h2 class="text-xl font-bold text-slate-800 border-b-2 border-blue-500 pb-2 flex items-center gap-2">
          <i class="pi pi-chart-bar"></i>
          Resumen de Acumulados (Periodo Seleccionado)
        </h2>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Accumulated by Pilot Chart -->
          <Card class="shadow-md pdf-page-break-avoid">
            <template #title>Totales por Piloto</template>
            <template #content>
              <div class="h-[300px]">
                <Bar ref="pilotTotalChart" :data="pilotAccumulatedChartData" :options="chartOptions" />
              </div>
            </template>
          </Card>

          <!-- Accumulated by Aircraft Chart -->
          <Card class="shadow-md pdf-page-break-avoid">
            <template #title>Totales por Aeronave</template>
            <template #content>
              <div class="h-[300px]">
                <Bar ref="aircraftTotalChart" :data="aircraftAccumulatedChartData" :options="chartOptions" />
              </div>
            </template>
          </Card>

          <!-- Accumulated by Client Chart -->
          <Card class="shadow-md pdf-page-break-avoid">
            <template #title>Totales por Cliente</template>
            <template #content>
              <div class="h-[300px]">
                <Bar ref="clientTotalChart" :data="clientAccumulatedChartData" :options="chartOptions" />
              </div>
            </template>
          </Card>
        </div>

        <!-- Summary Tables Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Summary Table Pilot -->
          <Card class="shadow-sm">
            <template #content>
              <DataTable :value="accumulatedByPilot" size="small" stripedRows>
                <Column field="name" header="Piloto"></Column>
                <Column field="hectares" header="Hectáreas Total" class="text-right">
                  <template #body="{ data }">{{ formatNumber(data.hectares) }}</template>
                </Column>
              </DataTable>
            </template>
          </Card>

          <!-- Summary Table Aircraft -->
          <Card class="shadow-sm">
            <template #content>
              <DataTable :value="accumulatedByAircraft" size="small" stripedRows>
                <Column field="name" header="Aeronave"></Column>
                <Column field="hectares" header="Hectáreas Total" class="text-right">
                  <template #body="{ data }">{{ formatNumber(data.hectares) }}</template>
                </Column>
              </DataTable>
            </template>
          </Card>

          <!-- Summary Table Client -->
          <Card class="shadow-sm">
            <template #content>
              <DataTable :value="accumulatedByClient" size="small" stripedRows>
                <Column field="name" header="Cliente"></Column>
                <Column field="hectares" header="Hectáreas Total" class="text-right">
                  <template #body="{ data }">{{ formatNumber(data.hectares) }}</template>
                </Column>
              </DataTable>
            </template>
          </Card>
        </div>
      </section>

      <!-- DAILY DETAIL SECTION -->
      <section class="space-y-8">
        <h2 class="text-xl font-bold text-slate-800 border-b-2 border-green-500 pb-2 flex items-center gap-2">
          <i class="pi pi-calendar"></i>
          Detalle Diario por Entidad
        </h2>

        <!-- Charts Section -->
        <div class="grid grid-cols-1 gap-8">
          <!-- Hectares by Pilot -->
          <Card class="shadow-md pdf-page-break-avoid">
            <template #title>
              <div class="flex items-center gap-2">
                <i class="pi pi-users text-blue-600"></i>
                <span>Proyección Diaria por Piloto</span>
              </div>
            </template>
            <template #content>
              <div class="h-[400px]">
                <Bar v-if="pilotChartData" ref="pilotDailyChart" :data="pilotChartData" :options="chartOptions" />
                <div v-else class="flex items-center justify-center h-full text-slate-400">
                  No hay datos para mostrar
                </div>
              </div>
            </template>
          </Card>

          <!-- Hectares by Aircraft -->
          <Card class="shadow-md pdf-page-break-avoid">
            <template #title>
              <div class="flex items-center gap-2">
                <i class="pi pi-plane text-green-600"></i>
                <span>Proyección Diaria por Aeronave</span>
              </div>
            </template>
            <template #content>
              <div class="h-[400px]">
                <Bar v-if="aircraftChartData" ref="aircraftDailyChart" :data="aircraftChartData" :options="chartOptions" />
                <div v-else class="flex items-center justify-center h-full text-slate-400">
                  No hay datos para mostrar
                </div>
              </div>
            </template>
          </Card>

          <!-- Hectares by Client -->
          <Card class="shadow-md pdf-page-break-avoid">
            <template #title>
              <div class="flex items-center gap-2">
                <i class="pi pi-building text-orange-600"></i>
                <span>Proyección Diaria por Cliente/Finca</span>
              </div>
            </template>
            <template #content>
              <div class="h-[400px]">
                <Bar v-if="clientChartData" ref="clientDailyChart" :data="clientChartData" :options="chartOptions" />
                <div v-else class="flex items-center justify-center h-full text-slate-400">
                  No hay datos para mostrar
                </div>
              </div>
            </template>
          </Card>
        </div>

        <!-- Tables Section -->
        <div class="space-y-8">
          <!-- Table by Pilot -->
          <Card class="shadow-md pdf-page-break-avoid">
            <template #title>Detalle Planificado por Piloto</template>
            <template #content>
              <DataTable :value="tableDataByPilot" size="small" stripedRows responsiveLayout="scroll" paginator :rows="10">
                <Column field="date" header="Fecha" sortable style="min-width: 100px"></Column>
                <Column field="piloto_name" header="Piloto" sortable style="min-width: 150px"></Column>
                <Column field="pista_name" header="Pista" sortable style="min-width: 120px"></Column>
                <Column field="cliente_name" header="Cliente" sortable style="min-width: 150px"></Column>
                <Column field="finca_name" header="Finca" sortable style="min-width: 150px"></Column>
                <Column field="sector_name" header="Sector" sortable style="min-width: 120px"></Column>
                <Column field="hectares" header="Hectáreas" sortable class="text-right" style="min-width: 100px">
                  <template #body="{ data }">
                    <span class="font-semibold">{{ formatNumber(data.hectares) }}</span>
                  </template>
                </Column>
              </DataTable>
            </template>
          </Card>

          <!-- Table by Aircraft -->
          <Card class="shadow-md pdf-page-break-avoid">
            <template #title>Detalle Planificado por Aeronave</template>
            <template #content>
              <DataTable :value="tableDataByAircraft" size="small" stripedRows responsiveLayout="scroll" paginator :rows="10">
                <Column field="date" header="Fecha" sortable style="min-width: 100px"></Column>
                <Column field="aeronave_name" header="Aeronave" sortable style="min-width: 150px"></Column>
                <Column field="pista_name" header="Pista" sortable style="min-width: 120px"></Column>
                <Column field="cliente_name" header="Cliente" sortable style="min-width: 150px"></Column>
                <Column field="finca_name" header="Finca" sortable style="min-width: 150px"></Column>
                <Column field="sector_name" header="Sector" sortable style="min-width: 120px"></Column>
                <Column field="hectares" header="Hectáreas" sortable class="text-right" style="min-width: 100px">
                  <template #body="{ data }">
                    <span class="font-semibold">{{ formatNumber(data.hectares) }}</span>
                  </template>
                </Column>
              </DataTable>
            </template>
          </Card>
        </div>
      </section>
    </div>

    <!-- Toast for notifications -->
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
import DateRangeSelector from '@/components/reports/DateRangeSelector.vue'
import { reportsApi, type PlanningReportResponse } from '@/api/reports'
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

// Register Chart.js components
ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale)

const toast = useToast()
const loading = ref(false)
const exportingPdf = ref(false)
const reportData = ref<PlanningReportResponse['data'] | null>(null)

// Chart Refs
const pilotTotalChart = ref<any>(null)
const aircraftTotalChart = ref<any>(null)
const clientTotalChart = ref<any>(null)
const pilotDailyChart = ref<any>(null)
const aircraftDailyChart = ref<any>(null)
const clientDailyChart = ref<any>(null)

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

// Load initial options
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
    console.error('Error loading options', error)
  }
}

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

    const response = await reportsApi.getPlanningReport(params)
    // response.data is PlanningReportResponse
    reportData.value = response.data.data
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'No se pudo cargar el reporte',
      life: 3000,
    })
  } finally {
    loading.value = false
  }
}

// Chart Options
const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom' as const,
    },
    tooltip: {
      mode: 'index' as const,
      intersect: false,
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      title: {
        display: true,
        text: 'Hectáreas',
      },
    },
    x: {
      stacked: false,
    },
  },
}

// Generate colors for datasets
const colors = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', 
  '#ec4899', '#06b6d4', '#84cc16', '#64748b', '#f97316'
]

const getChartData = (data: any[], nameKey: string) => {
  if (!data || data.length === 0) return null

  const dates = [...new Set(data.map(d => d.date))].sort()
  const entities = [...new Set(data.map(d => d[nameKey]))]
  
  const datasets = entities.map((entityName, index) => {
    return {
      label: entityName,
      backgroundColor: colors[index % colors.length],
      data: dates.map(date => {
        const entry = data.find(d => d.date === date && d[nameKey] === entityName)
        return entry ? entry.hectares : 0
      })
    }
  })

  return {
    labels: dates,
    datasets
  }
}

const pilotChartData = computed(() => 
  getChartData(reportData.value?.charts?.by_pilot || [], 'piloto_name')
)

const aircraftChartData = computed(() => 
  getChartData(reportData.value?.charts?.by_aircraft || [], 'aeronave_name')
)

const clientChartData = computed(() => 
  getChartData(reportData.value?.charts?.by_client || [], 'cliente_name')
)

// Accumulated Calculations
const accumulatedByPilot = computed(() => {
  if (!reportData.value?.charts?.by_pilot) return []
  const totals: Record<string, number> = {}
  reportData.value.charts.by_pilot.forEach(d => {
    const name = d.piloto_name || 'N/A'
    totals[name] = (totals[name] || 0) + Number(d.hectares)
  })
  return Object.entries(totals).map(([name, hectares]) => ({ name, hectares }))
    .sort((a, b) => b.hectares - a.hectares)
})

const accumulatedByAircraft = computed(() => {
  if (!reportData.value?.charts?.by_aircraft) return []
  const totals: Record<string, number> = {}
  reportData.value.charts.by_aircraft.forEach(d => {
    const name = d.aeronave_name || 'N/A'
    totals[name] = (totals[name] || 0) + Number(d.hectares)
  })
  return Object.entries(totals).map(([name, hectares]) => ({ name, hectares }))
    .sort((a, b) => b.hectares - a.hectares)
})

const accumulatedByClient = computed(() => {
  if (!reportData.value?.charts?.by_client) return []
  const totals: Record<string, number> = {}
  reportData.value.charts.by_client.forEach(d => {
    const name = d.cliente_name || 'N/A'
    totals[name] = (totals[name] || 0) + Number(d.hectares)
  })
  return Object.entries(totals).map(([name, hectares]) => ({ name, hectares }))
    .sort((a, b) => b.hectares - a.hectares)
})

// Accumulated Charts Data
const pilotAccumulatedChartData = computed(() => {
  const data = accumulatedByPilot.value
  return {
    labels: data.map(d => d.name),
    datasets: [{
      label: 'Hectáreas Totales',
      backgroundColor: '#3b82f6',
      data: data.map(d => d.hectares)
    }]
  }
})

const aircraftAccumulatedChartData = computed(() => {
  const data = accumulatedByAircraft.value
  return {
    labels: data.map(d => d.name),
    datasets: [{
      label: 'Hectáreas Totales',
      backgroundColor: '#10b981',
      data: data.map(d => d.hectares)
    }]
  }
})

const clientAccumulatedChartData = computed(() => {
  const data = accumulatedByClient.value
  return {
    labels: data.map(d => d.name),
    datasets: [{
      label: 'Hectáreas Totales',
      backgroundColor: '#f59e0b',
      data: data.map(d => d.hectares)
    }]
  }
})

const tableDataByPilot = computed(() => {
  if (!reportData.value?.schedules) return []
  return reportData.value.schedules.map(s => ({
    date: s.scheduled_date.split('T')[0],
    piloto_name: s.piloto?.name || 'N/A',
    pista_name: s.pista?.name || 'N/A',
    cliente_name: s.finca?.cliente?.name || 'N/A',
    finca_name: s.finca?.name || 'N/A',
    sector_name: s.finca_sector?.name || s.sector?.name || 'N/A',
    hectares: Number(s.hectares)
  }))
})

const tableDataByAircraft = computed(() => {
  if (!reportData.value?.schedules) return []
  return reportData.value.schedules.map(s => ({
    date: s.scheduled_date.split('T')[0],
    aeronave_name: s.aeronave?.name || 'N/A',
    pista_name: s.pista?.name || 'N/A',
    cliente_name: s.finca?.cliente?.name || 'N/A',
    finca_name: s.finca?.name || 'N/A',
    sector_name: s.finca_sector?.name || s.sector?.name || 'N/A',
    hectares: Number(s.hectares)
  }))
})

const formatNumber = (val: any) => {
  return new Intl.NumberFormat('es-EC').format(Number(val))
}

const exportExcel = () => {
  if (!reportData.value?.schedules) return

  const headers = ['Fecha', 'Código', 'Piloto', 'Aeronave', 'Matrícula', 'Pista', 'Cliente', 'Finca', 'Sector', 'Zona', 'Hectáreas', 'Estado']
  const data = reportData.value.schedules.map(s => [
    s.scheduled_date.split('T')[0],
    s.code,
    s.piloto?.name || 'N/A',
    s.aeronave?.name || 'N/A',
    s.aeronave?.registration || 'N/A',
    s.pista?.name || 'N/A',
    s.finca?.cliente?.name || 'N/A',
    s.finca?.name || 'N/A',
    s.finca_sector?.name || s.sector?.name || 'N/A',
    s.zona?.name || 'N/A',
    s.hectares,
    s.status
  ])

  const wb = utils.book_new()
  const ws = utils.aoa_to_sheet([headers, ...data])
  utils.book_append_sheet(wb, ws, 'Planificación')
  writeFile(wb, `reporte_planificacion_${format(new Date(), 'yyyy-MM-dd')}.xlsx`)
  
  toast.add({
    severity: 'success',
    summary: 'Éxito',
    detail: 'Reporte exportado a Excel correctamente',
    life: 3000,
  })
}

const exportPDF = async () => {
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

    // Capture chart images
    params.chart_pilot_total = pilotTotalChart.value?.chart?.toBase64Image()
    params.chart_aircraft_total = aircraftTotalChart.value?.chart?.toBase64Image()
    params.chart_client_total = clientTotalChart.value?.chart?.toBase64Image()
    params.chart_pilot_daily = pilotDailyChart.value?.chart?.toBase64Image()
    params.chart_aircraft_daily = aircraftDailyChart.value?.chart?.toBase64Image()
    params.chart_client_daily = clientDailyChart.value?.chart?.toBase64Image()

    const response = await reportsApi.downloadPlanningPdf(params)
    
    // Create download link for the blob
    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `reporte_planificacion_${format(new Date(), 'yyyy-MM-dd')}.pdf`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)

    toast.add({
      severity: 'success',
      summary: 'Éxito',
      detail: 'Reporte PDF generado correctamente',
      life: 3000,
    })
  } catch (error) {
    console.error('PDF export error', error)
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'No se pudo generar el PDF en el servidor',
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

<style scoped>
.planning-report {
  background-color: #f8fafc;
  min-height: 100vh;
}

.pdf-page-break-avoid {
  page-break-inside: avoid !important;
  break-inside: avoid !important;
}
</style>
