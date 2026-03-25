<template>
  <div class="reports-dashboard p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-800">Reportes Operativos</h1>
        <p class="text-slate-600 mt-1">Panel de control de operaciones de vuelo</p>
      </div>
      
      <div class="flex flex-col gap-4">
        <!-- Period Selector Buttons -->
        <DateRangeSelector
          v-model="dashboardFilters"
          @apply="loadDashboardData"
        />
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center py-12">
      <ProgressSpinner style="width: 50px; height: 50px" />
    </div>

    <!-- Error State -->
    <Message v-else-if="error" severity="error" :closable="false">
      {{ error }}
    </Message>

    <!-- Dashboard Content -->
    <div v-else-if="dashboardData" class="space-y-6">
      <!-- KPI Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <KPICard
          title="Vuelos"
          :value="dashboardData.kpis?.total_flights || 0"
          subtitle="Vuelos completados"
          icon="pi pi-send"
          color="blue"
        />
        <KPICard
          title="Horas"
          :value="formatHours(dashboardData.kpis?.total_hours || 0)"
          subtitle="Horas de vuelo"
          icon="pi pi-clock"
          color="green"
        />
        <KPICard
          title="Hectáreas"
          :value="formatNumber(dashboardData.kpis?.total_hectares || 0)"
          subtitle="Hectáreas cubiertas"
          icon="pi pi-thumbs-up"
          color="orange"
        />
        <KPICard
          title="Aeronaves"
          :value="dashboardData.kpis?.active_aircraft || 0"
          subtitle="Aeronaves activas"
          icon="pi pi-plane"
          color="purple"
        />
        <KPICard
          title="Pilotos"
          :value="dashboardData.kpis?.active_pilots || 0"
          subtitle="Pilotos activos"
          icon="pi pi-users"
          color="teal"
        />
      </div>

      <!-- Charts Row 1 -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Aircraft Charts -->
        <div class="lg:col-span-1 space-y-6">
          <div class="flex items-center gap-2 mb-4">
            <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <i class="pi pi-plane text-blue-600 text-xl"></i>
            </div>
            <div>
              <h3 class="text-lg font-semibold text-slate-800">Aeronaves</h3>
              <p class="text-xs text-slate-500">Top 10 por métrica</p>
            </div>
          </div>
          
          <!-- Top Aircraft by Hours -->
          <Card class="shadow-md">
            <template #title>
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-semibold text-slate-700">Por Horas</h4>
                <i class="pi pi-clock text-blue-500 text-lg"></i>
              </div>
            </template>
            <template #content>
              <Bar
                :data="topAircraftHoursData"
                :options="compactChartOptions"
                height="160"
              />
            </template>
          </Card>

          <!-- Top Aircraft by Hectares -->
          <Card class="shadow-md">
            <template #title>
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-semibold text-slate-700">Por Hectáreas</h4>
                <i class="pi pi-thumbs-up text-orange-500 text-lg"></i>
              </div>
            </template>
            <template #content>
              <Bar
                :data="topAircraftHectaresData"
                :options="compactChartOptions"
                height="160"
              />
            </template>
          </Card>

          <!-- Top Aircraft by Tachometer -->
          <Card class="shadow-md">
            <template #title>
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-semibold text-slate-700">Por Tacómetro</h4>
                <i class="pi pi-speedometer text-purple-500 text-lg"></i>
              </div>
            </template>
            <template #content>
              <Bar
                :data="topAircraftTacometerData"
                :options="compactChartOptions"
                height="160"
              />
            </template>
          </Card>
        </div>

        <!-- Pilot Charts -->
        <div class="lg:col-span-1 space-y-6">
          <div class="flex items-center gap-2 mb-4">
            <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <i class="pi pi-users text-green-600 text-xl"></i>
            </div>
            <div>
              <h3 class="text-lg font-semibold text-slate-800">Pilotos</h3>
              <p class="text-xs text-slate-500">Top 10 por métrica</p>
            </div>
          </div>
          
          <!-- Top Pilots by Hours -->
          <Card class="shadow-md">
            <template #title>
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-semibold text-slate-700">Por Horas</h4>
                <i class="pi pi-clock text-green-500 text-lg"></i>
              </div>
            </template>
            <template #content>
              <Bar
                :data="topPilotsHoursData"
                :options="compactChartOptions"
                height="160"
              />
            </template>
          </Card>

          <!-- Top Pilots by Hectares -->
          <Card class="shadow-md">
            <template #title>
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-semibold text-slate-700">Por Hectáreas</h4>
                <i class="pi pi-thumbs-up text-teal-500 text-lg"></i>
              </div>
            </template>
            <template #content>
              <Bar
                :data="topPilotsHectaresData"
                :options="compactChartOptions"
                height="160"
              />
            </template>
          </Card>

          <!-- Top Pilots by Tachometer -->
          <Card class="shadow-md">
            <template #title>
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-semibold text-slate-700">Por Tacómetro</h4>
                <i class="pi pi-speedometer text-indigo-500 text-lg"></i>
              </div>
            </template>
            <template #content>
              <Bar
                :data="topPilotsTacometerData"
                :options="compactChartOptions"
                height="160"
              />
            </template>
          </Card>
        </div>

        <!-- Client & Zone Charts -->
        <div class="lg:col-span-1 space-y-6">
          <div class="flex items-center gap-2 mb-4">
            <div class="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <i class="pi pi-chart-pie text-orange-600 text-xl"></i>
            </div>
            <div>
              <h3 class="text-lg font-semibold text-slate-800">Distribución</h3>
              <p class="text-xs text-slate-500">Por cliente y zona</p>
            </div>
          </div>
          
          <!-- Hectares by Client -->
          <Card class="shadow-md">
            <template #title>
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-semibold text-slate-700">Por Cliente</h4>
                <i class="pi pi-briefcase text-orange-500 text-lg"></i>
              </div>
            </template>
            <template #content>
              <Pie
                :data="hectaresByClientData"
                :options="chartOptions"
                height="200"
              />
            </template>
          </Card>

          <!-- Hectares by Zone -->
          <Card class="shadow-md">
            <template #title>
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-semibold text-slate-700">Por Zona</h4>
                <i class="pi pi-map-marker text-blue-500 text-lg"></i>
              </div>
            </template>
            <template #content>
              <Pie
                :data="hectaresByZoneChartData"
                :options="chartOptions"
                height="200"
              />
            </template>
          </Card>
        </div>
      </div>
    </div>
  </div>
  <Toast />
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { reportsApi } from '@/api/reports'
import { Bar, Pie } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import KPICard from '@/components/reports/KPICard.vue'
import DateRangeSelector from '@/components/reports/DateRangeSelector.vue'
import ProgressSpinner from 'primevue/progressspinner'
import Message from 'primevue/message'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Toast from 'primevue/toast'
import { useToast } from 'primevue/usetoast'

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
)

const toast = useToast()
const dashboardFilters = ref<{ dateFrom?: Date; dateTo?: Date }>({})
const loading = ref(false)
const error = ref<string | null>(null)
const dashboardData = ref<any>(null)

// Chart options
const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: true,
      position: 'bottom' as const,
    },
  },
}

const compactChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
  },
  scales: {
    x: {
      beginAtZero: true,
      ticks: {
        maxRotation: 45,
        minRotation: 45,
        font: {
          size: 10,
        },
      },
    },
    y: {
      beginAtZero: true,
      ticks: {
        font: {
          size: 10,
        },
      },
    },
  },
}

// Computed: Top Aircraft Hours Chart Data
const topAircraftHoursData = computed(() => {
  if (!dashboardData.value?.top_aircraft) return { labels: [], datasets: [] }
  
  const labels = dashboardData.value.top_aircraft.map((a: any) => a.name)
  const data = dashboardData.value.top_aircraft.map((a: any) => parseFloat(a.hours || 0).toFixed(2))
  
  return {
    labels,
    datasets: [
      {
        label: 'Horas de vuelo',
        data,
        backgroundColor: 'rgba(59, 130, 246, 0.7)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
      },
    ],
  }
})

// Computed: Top Aircraft Hectares Chart Data
const topAircraftHectaresData = computed(() => {
  if (!dashboardData.value?.top_aircraft_hectares) return { labels: [], datasets: [] }
  
  const labels = dashboardData.value.top_aircraft_hectares.map((a: any) => a.name)
  const data = dashboardData.value.top_aircraft_hectares.map((a: any) => parseFloat(a.hectares || 0).toFixed(2))
  
  return {
    labels,
    datasets: [
      {
        label: 'Hectáreas',
        data,
        backgroundColor: 'rgba(249, 115, 22, 0.7)',
        borderColor: 'rgba(249, 115, 22, 1)',
        borderWidth: 1,
      },
    ],
  }
})

// Computed: Top Pilots Hours Chart Data
const topPilotsHoursData = computed(() => {
  if (!dashboardData.value?.top_pilots) return { labels: [], datasets: [] }
  
  const labels = dashboardData.value.top_pilots.map((p: any) => p.name)
  const data = dashboardData.value.top_pilots.map((p: any) => parseFloat(p.hours || 0).toFixed(2))
  
  return {
    labels,
    datasets: [
      {
        label: 'Horas de vuelo',
        data,
        backgroundColor: 'rgba(34, 197, 94, 0.7)',
        borderColor: 'rgba(34, 197, 94, 1)',
        borderWidth: 1,
      },
    ],
  }
})

// Computed: Top Pilots Hectares Chart Data
const topPilotsHectaresData = computed(() => {
  if (!dashboardData.value?.top_pilots_hectares) return { labels: [], datasets: [] }
  
  const labels = dashboardData.value.top_pilots_hectares.map((p: any) => p.name)
  const data = dashboardData.value.top_pilots_hectares.map((p: any) => parseFloat(p.hectares || 0).toFixed(2))
  
  return {
    labels,
    datasets: [
      {
        label: 'Hectáreas',
        data,
        backgroundColor: 'rgba(20, 184, 166, 0.7)',
        borderColor: 'rgba(20, 184, 166, 1)',
        borderWidth: 1,
      },
    ],
  }
})

// Computed: Top Aircraft Tachometer Chart Data
const topAircraftTacometerData = computed(() => {
  if (!dashboardData.value?.top_aircraft_tacometer) return { labels: [], datasets: [] }
  
  const labels = dashboardData.value.top_aircraft_tacometer.map((a: any) => a.name)
  const data = dashboardData.value.top_aircraft_tacometer.map((a: any) => parseFloat(a.tach_change || 0).toFixed(2))
  
  return {
    labels,
    datasets: [
      {
        label: 'Cambio de Tacómetro',
        data,
        backgroundColor: 'rgba(147, 51, 234, 0.7)',
        borderColor: 'rgba(147, 51, 234, 1)',
        borderWidth: 1,
      },
    ],
  }
})

// Computed: Top Pilots Tachometer Chart Data
const topPilotsTacometerData = computed(() => {
  if (!dashboardData.value?.top_pilots_tacometer) return { labels: [], datasets: [] }
  
  const labels = dashboardData.value.top_pilots_tacometer.map((p: any) => p.name)
  const data = dashboardData.value.top_pilots_tacometer.map((p: any) => parseFloat(p.tach_change || 0).toFixed(2))
  
  return {
    labels,
    datasets: [
      {
        label: 'Cambio de Tacómetro',
        data,
        backgroundColor: 'rgba(99, 102, 241, 0.7)',
        borderColor: 'rgba(99, 102, 241, 1)',
        borderWidth: 1,
      },
    ],
  }
})

// Computed: Hectares by Client Chart Data
const hectaresByClientData = computed(() => {
  if (!dashboardData.value?.hectares_by_client) return { labels: [], datasets: [] }
  
  const labels = dashboardData.value.hectares_by_client.map((c: any) => c.client_name)
  const data = dashboardData.value.hectares_by_client.map((c: any) => parseFloat(c.hectares || 0).toFixed(2))
  
  return {
    labels,
    datasets: [
      {
        label: 'Hectáreas',
        data,
        backgroundColor: [
          'rgba(249, 115, 22, 0.7)',
          'rgba(236, 72, 153, 0.7)',
          'rgba(168, 85, 247, 0.7)',
          'rgba(139, 92, 246, 0.7)',
          'rgba(99, 102, 241, 0.7)',
          'rgba(79, 70, 229, 0.7)',
          'rgba(67, 56, 202, 0.7)',
          'rgba(59, 130, 246, 0.7)',
          'rgba(34, 211, 238, 0.7)',
          'rgba(52, 211, 153, 0.7)',
        ],
        borderColor: [
          'rgba(249, 115, 22, 1)',
          'rgba(236, 72, 153, 1)',
          'rgba(168, 85, 247, 1)',
          'rgba(139, 92, 246, 1)',
          'rgba(99, 102, 241, 1)',
          'rgba(79, 70, 229, 1)',
          'rgba(67, 56, 202, 1)',
          'rgba(59, 130, 246, 1)',
          'rgba(34, 211, 238, 1)',
          'rgba(52, 211, 153, 1)',
        ],
        borderWidth: 1,
      },
    ],
  }
})

// Computed: Hectares by Zone Chart Data
const hectaresByZoneChartData = computed(() => {
  if (!dashboardData.value?.hectares_by_zone) return { labels: [], datasets: [] }
  
  const labels = dashboardData.value.hectares_by_zone.map((z: any) => z.name)
  const data = dashboardData.value.hectares_by_zone.map((z: any) => parseFloat(z.hectares || 0).toFixed(2))
  
  return {
    labels,
    datasets: [
      {
        label: 'Hectáreas',
        data,
        backgroundColor: [
          'rgba(249, 115, 22, 0.7)',
          'rgba(236, 72, 153, 0.7)',
          'rgba(168, 85, 247, 0.7)',
          'rgba(139, 92, 246, 0.7)',
          'rgba(99, 102, 241, 0.7)',
          'rgba(79, 70, 229, 0.7)',
          'rgba(67, 56, 202, 0.7)',
          'rgba(59, 130, 246, 0.7)',
        ],
        borderColor: [
          'rgba(249, 115, 22, 1)',
          'rgba(236, 72, 153, 1)',
          'rgba(168, 85, 247, 1)',
          'rgba(139, 92, 246, 1)',
          'rgba(99, 102, 241, 1)',
          'rgba(79, 70, 229, 1)',
          'rgba(67, 56, 202, 1)',
          'rgba(59, 130, 246, 1)',
        ],
        borderWidth: 1,
      },
    ],
  }
})

// Computed: Average Hours Per Flight
const calculateAvgHoursPerFlight = computed(() => {
  if (!dashboardData.value || !dashboardData.value.kpis || dashboardData.value.kpis.total_flights === 0) return 0
  return dashboardData.value.kpis.total_hours / dashboardData.value.kpis.total_flights
})

// Computed: Average Hours Per Day
const calculateAvgHoursPerDay = computed(() => {
  if (!dashboardData.value || !dashboardData.value.date_from || !dashboardData.value.date_to) return 0
  const startDate = new Date(dashboardData.value.date_from)
  const endDate = new Date(dashboardData.value.date_to)
  const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1
  return days > 0 ? dashboardData.value.kpis.total_hours / days : 0
})

// Methods
async function loadDashboardData() {
  loading.value = true
  error.value = null

  try {
    const params: any = {}
    if (dashboardFilters.value.dateFrom) {
      params.date_from = dashboardFilters.value.dateFrom.toISOString().split('T')[0]
    }
    if (dashboardFilters.value.dateTo) {
      params.date_to = dashboardFilters.value.dateTo.toISOString().split('T')[0]
    }

    const response = await reportsApi.getDashboard(params)
    const data = response.data.data
    
    // Convert string numbers to actual numbers
    dashboardData.value = {
      ...data,
      kpis: {
        total_flights: parseInt(data.kpis.total_flights) || 0,
        total_hours: parseFloat(data.kpis.total_hours) || 0,
        total_hectares: parseFloat(data.kpis.total_hectares) || 0,
        active_aircraft: parseInt(data.kpis.active_aircraft) || 0,
        active_pilots: parseInt(data.kpis.active_pilots) || 0,
      },
      top_aircraft: data.top_aircraft?.map((a: any) => ({
        ...a,
        hours: parseFloat(a.hours) || 0,
      })) || [],
      top_aircraft_hectares: data.top_aircraft_hectares?.map((a: any) => ({
        ...a,
        hectares: parseFloat(a.hectares) || 0,
      })) || [],
      top_pilots: data.top_pilots?.map((p: any) => ({
        ...p,
        hours: parseFloat(p.hours) || 0,
      })) || [],
      top_pilots_hectares: data.top_pilots_hectares?.map((p: any) => ({
        ...p,
        hectares: parseFloat(p.hectares) || 0,
      })) || [],
      top_aircraft_tacometer: data.top_aircraft_tacometer?.map((a: any) => ({
        ...a,
        tach_change: parseFloat(a.tach_change) || 0,
      })) || [],
      top_pilots_tacometer: data.top_pilots_tacometer?.map((p: any) => ({
        ...p,
        tach_change: parseFloat(p.tach_change) || 0,
      })) || [],
      hectares_by_client: data.hectares_by_client?.map((c: any) => ({
        ...c,
        hectares: parseFloat(c.hectares) || 0,
      })) || [],
      hectares_by_zone: data.hectares_by_zone?.map((z: any) => ({
        ...z,
        hectares: parseFloat(z.hectares) || 0,
      })) || [],
    }
  } catch (err: any) {
    error.value = err.response?.data?.error?.message || 'Error al cargar los datos del dashboard'
    console.error('Error loading dashboard:', err)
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

function formatHours(hours: number): string {
  return hours.toFixed(2) + 'h'
}

function formatNumber(num: number): string {
  return num.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return '-'
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

// Lifecycle
onMounted(() => {
  loadDashboardData()
})
</script>

<style scoped>
.reports-dashboard {
  background-color: #f8fafc;
  min-height: 100%;
}
</style>
