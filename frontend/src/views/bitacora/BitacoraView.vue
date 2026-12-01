<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Bitácora</h1>
        <p class="text-slate-600 mt-1">Registro de vuelos y prevuelos</p>
      </div>
      <div class="flex items-center gap-3">
        <Button
          label="Exportar PDF"
          icon="pi pi-file-pdf"
          @click="exportToPdf"
          severity="danger"
          outlined
          :loading="exportingPdf"
        />
        <Button
          label="Exportar Excel"
          icon="pi pi-file-excel"
          @click="exportToExcel"
          severity="success"
          outlined
        />
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-xl border border-slate-200 p-4 mb-6">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Date Range -->
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">Fecha Desde</label>
          <Calendar
            v-model="filters.date_from"
            dateFormat="yy-mm-dd"
            placeholder="Seleccionar fecha"
            class="w-full"
            showIcon
          />
        </div>
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">Fecha Hasta</label>
          <Calendar
            v-model="filters.date_to"
            dateFormat="yy-mm-dd"
            placeholder="Seleccionar fecha"
            class="w-full"
            showIcon
          />
        </div>

        <!-- Pilot -->
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">Piloto</label>
          <Dropdown
            v-model="filters.piloto_id"
            :options="pilotOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Todos los pilotos"
            class="w-full"
            showClear
            :loading="pilotsQuery.isLoading.value"
          />
        </div>

        <!-- Aircraft -->
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">Aeronave</label>
          <Dropdown
            v-model="filters.aeronave_id"
            :options="aircraftOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Todas las aeronaves"
            class="w-full"
            showClear
            :loading="aircraftQuery.isLoading.value"
          />
        </div>

        <!-- Runway -->
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">Pista</label>
          <Dropdown
            v-model="filters.pista_id"
            :options="pistaOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Todas las pistas"
            class="w-full"
            showClear
            :loading="pistasQuery.isLoading.value"
          />
        </div>

        <!-- Finca -->
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">Cliente/Finca</label>
          <Dropdown
            v-model="filters.finca_id"
            :options="fincaOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Todas las fincas"
            class="w-full"
            showClear
            :loading="fincasQuery.isLoading.value"
          />
        </div>

        <!-- Zone -->
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">Zona</label>
          <Dropdown
            v-model="filters.zona_id"
            :options="zonaOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Todas las zonas"
            class="w-full"
            showClear
            :loading="zonasQuery.isLoading.value"
          />
        </div>

        <!-- Sector -->
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">Sector</label>
          <Dropdown
            v-model="filters.finca_sector_id"
            :options="sectorOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Todos los sectores"
            class="w-full"
            showClear
            :loading="sectorsQuery.isLoading.value"
          />
        </div>

        <!-- Status -->
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">Estado</label>
          <Dropdown
            v-model="filters.status"
            :options="statusOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Todos los estados"
            class="w-full"
            showClear
          />
        </div>

        <!-- Actions -->
        <div class="flex items-end gap-2">
          <Button
            label="Filtrar"
            icon="pi pi-filter"
            @click="applyFilters"
            class="w-full"
          />
          <Button
            label="Limpiar"
            icon="pi pi-times"
            @click="clearFilters"
            severity="secondary"
            outlined
            class="w-full"
          />
        </div>
      </div>
    </div>

    <!-- Data Display (Grouped) -->
    <div v-if="schedulesQuery.isLoading.value" class="p-6 bg-white rounded-xl border border-slate-200">
      <Skeleton height="400px" borderRadius="12px" />
    </div>
    <div v-else-if="schedulesQuery.isError.value" class="bg-white rounded-xl border border-red-200 p-12 text-center">
      <i class="pi pi-exclamation-circle text-6xl text-red-300 mb-4 block"></i>
      <h3 class="text-xl font-bold text-slate-800 mb-2">Error al cargar la bitácora</h3>
      <p class="text-slate-600 mb-6">{{ (schedulesQuery.error.value as any)?.message || 'Ha ocurrido un error inesperado al recuperar los datos.' }}</p>
      <Button label="Reintentar" icon="pi pi-refresh" @click="schedulesQuery.refetch()" />
    </div>
    <div v-else-if="groupedSchedules.length > 0" class="flex flex-col gap-8">
      <div v-for="group in groupedSchedules" :key="group.date" class="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <!-- Group Header (Date) -->
        <div class="bg-slate-50 border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <i class="pi pi-calendar text-blue-600 font-bold"></i>
            <h2 class="text-lg font-bold text-slate-800">{{ group.humanDate }}</h2>
          </div>
          <Tag :value="`${group.items.length} ${group.items.length === 1 ? 'Vuelo' : 'Vuelos'}`" severity="secondary" rounded />
        </div>

        <!-- Group Table -->
        <DataTable
          :value="group.items"
          stripedRows
          class="text-sm border-none"
          responsiveLayout="scroll"
        >
          <Column header="Piloto" class="w-1/4">
            <template #body="{ data }">
              <span class="font-bold text-blue-700 text-base">{{ data.piloto?.name || '-' }}</span>
            </template>
          </Column>
          <Column header="Aeronave" class="w-1/4">
            <template #body="{ data }">
              <div class="flex flex-col">
                <span class="font-bold text-slate-800">{{ data.aeronave?.name || '-' }}</span>
                <span v-if="data.aeronave?.registration" class="text-xs text-slate-500 font-semibold">
                  {{ data.aeronave.registration }}
                </span>
              </div>
            </template>
          </Column>
          <Column field="pista.name" header="Pista">
            <template #body="{ data }">
              <div class="flex items-center gap-1">
                <i class="pi pi-map text-slate-400 text-xs"></i>
                <span>{{ data.pista?.name || '-' }}</span>
              </div>
            </template>
          </Column>
          <Column header="Finca">
            <template #body="{ data }">
              <div class="flex flex-col">
                <div class="flex items-center gap-1 text-slate-700">
                  <i class="pi pi-map-marker text-slate-400 text-xs"></i>
                  <span>{{ data.finca?.name || '-' }}</span>
                </div>
                <span v-if="data.finca_sector" class="text-slate-500 text-[11px] ml-4 italic">
                  Sector: {{ data.finca_sector.name }}
                </span>
              </div>
            </template>
          </Column>
          <Column header="Hectáreas">
            <template #body="{ data }">
              <span v-if="data.hectares" class="font-medium text-slate-600">{{ data.hectares }} has</span>
              <span v-else class="text-slate-400">-</span>
            </template>
          </Column>
          <Column header="Vuelos" class="text-center" style="width: 100px">
            <template #body="{ data }">
              <div 
                class="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold cursor-pointer hover:bg-blue-100 transition-all border border-blue-100 shadow-sm"
                @click="viewFlightLogs(data)"
              >
                <i class="pi pi-map"></i>
                <span>{{ data.flights?.length || 0 }}</span>
              </div>
            </template>
          </Column>
          <Column header="Prevuelo" style="width: 80px" class="text-center">
            <template #body="{ data }">
              <div class="flex justify-center">
                <div 
                  v-if="data.airworthiness === 'ok'" 
                  class="flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-700 cursor-pointer hover:bg-green-200 transition-colors shadow-sm"
                  v-tooltip.top="'Prevuelo Apto - Ver detalles'"
                  @click="viewPrevuelo(data)"
                >
                  <i class="pi pi-eye text-sm"></i>
                </div>
                <div 
                  v-else-if="data.airworthiness === 'not_ok'" 
                  class="flex items-center justify-center w-8 h-8 rounded-full bg-red-100 text-red-700 cursor-pointer hover:bg-red-200 transition-colors shadow-sm"
                  v-tooltip.top="'Prevuelo No Apto - Ver detalles'"
                  @click="viewPrevuelo(data)"
                >
                  <i class="pi pi-eye text-sm"></i>
                </div>
                <span v-else class="text-slate-300">
                  <i class="pi pi-eye text-sm"></i>
                </span>
              </div>
            </template>
          </Column>
        </DataTable>
      </div>

      <!-- Main Paginator -->
      <div class="bg-white rounded-xl border border-slate-200 p-2 flex justify-center shadow-sm">
        <Paginator
          :first="(pagination.page - 1) * pagination.perPage"
          :rows="pagination.perPage"
          :totalRecords="pagination.total"
          :rowsPerPageOptions="[5, 10, 20, 30]"
          @page="onPage"
          template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
          currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} días con vuelos"
        />
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="bg-white rounded-xl border border-slate-200 py-16 text-center">
      <i class="pi pi-book text-6xl text-slate-200 mb-4 block"></i>
      <p class="text-slate-500 font-medium">No hay registros para los filtros seleccionados</p>
    </div>

    <!-- Flight Logs Viewer Dialog -->
    <FlightLogsViewerDialog
      v-model:visible="showFlightLogsDialog"
      :flights="selectedFlights"
      :pilot-name="selectedPilotName"
      :aircraft-name="selectedAircraftName"
    />

    <!-- Prevuelo Viewer Dialog -->
    <PrevueloViewerDialog
      v-model:visible="showPrevueloDialog"
      :schedule-id="selectedScheduleId"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { format, subDays } from 'date-fns'
import { es } from 'date-fns/locale'
import { schedulesApi } from '@/api/schedules'
import { pilotsApi } from '@/api/pilots'
import { aircraftApi } from '@/api/aircraft'
import { fincasApi } from '@/api/fincas'
import { pistasApi } from '@/api/pistas'
import { zonaApi } from '@/api/zonas'
import { fincaSectorsApi } from '@/api/fincaSectors'
import { utils, writeFile } from 'xlsx'
import { reportsApi } from '@/api/reports'
import { useToast } from 'primevue/usetoast'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Skeleton from 'primevue/skeleton'
import Calendar from 'primevue/calendar'
import Dropdown from 'primevue/dropdown'
import Paginator from 'primevue/paginator'
import PrevueloViewerDialog from '@/components/bitacora/PrevueloViewerDialog.vue'
import FlightLogsViewerDialog from '@/components/bitacora/FlightLogsViewerDialog.vue'
import type { FlightSchedule, Flight } from '@/types/schedule'

const toast = useToast()
const exportingPdf = ref(false)
const showPrevueloDialog = ref(false)
const showFlightLogsDialog = ref(false)
const selectedScheduleId = ref<number | null>(null)
const selectedFlights = ref<Flight[]>([])
const selectedPilotName = ref('')
const selectedAircraftName = ref('')

const pagination = ref({
  page: 1,
  perPage: 5, // Default to 5 days per page
  total: 0,
})

const sorting = ref({
  sortField: 'scheduled_date',
  sortOrder: -1,
})

const filters = ref({
  date_from: subDays(new Date(), 30) as Date | null, // Increase range to 30 days
  date_to: new Date() as Date | null,
  piloto_id: null as number | null,
  aeronave_id: null as number | null,
  pista_id: null as number | null,
  finca_id: null as number | null,
  zona_id: null as number | null,
  finca_sector_id: null as number | null,
  status: null as string | null,
})

const statusOptions = [
  { label: 'Programado', value: 'scheduled' },
  { label: 'En Progreso', value: 'in_progress' },
  { label: 'Completado', value: 'completed' },
  { label: 'Cancelado', value: 'cancelled' },
]

const schedulesQuery = useQuery({
  queryKey: computed(() => ['schedules', 'bitacora', filters.value, pagination.value.page, pagination.value.perPage, sorting.value]),
  queryFn: async () => {
    const params: Record<string, any> = {}
    
    if (filters.value.date_from) {
      params.date_from = format(filters.value.date_from, 'yyyy-MM-dd')
    }
    if (filters.value.date_to) {
      params.date_to = format(filters.value.date_to, 'yyyy-MM-dd')
    }
    if (filters.value.piloto_id) {
      params.piloto_id = filters.value.piloto_id
    }
    if (filters.value.aeronave_id) {
      params.aeronave_id = filters.value.aeronave_id
    }
    if (filters.value.pista_id) {
      params.pista_id = filters.value.pista_id
    }
    if (filters.value.finca_id) {
      params.finca_id = filters.value.finca_id
    }
    if (filters.value.zona_id) {
      params.zona_id = filters.value.zona_id
    }
    if (filters.value.finca_sector_id) {
      params.finca_sector_id = filters.value.finca_sector_id
    }
    if (filters.value.status) {
      params.status = filters.value.status
    }
    
    params.page = pagination.value.page
    params.per_page = pagination.value.perPage
    params.sort_field = sorting.value.sortField
    params.sort_order = sorting.value.sortOrder === 1 ? 'asc' : 'desc'
    params.paginate_by_date = true
    
    const response = await schedulesApi.getAll(params)
    console.log('Bitacora API Response:', response.data)
    pagination.value.total = response.data.total
    return response.data.data
  },
  staleTime: 0,
  gcTime: 0,
})

const schedules = computed(() => schedulesQuery.data.value || [])

const groupedSchedules = computed(() => {
  if (!schedules.value || !schedules.value.length) return []

  const groups: Record<string, any> = {}

  schedules.value.forEach((s: FlightSchedule) => {
    if (!s.scheduled_date) return
    
    const dateKey = s.scheduled_date.split('T')[0]
    if (!groups[dateKey]) {
      groups[dateKey] = {
        date: dateKey,
        humanDate: formatHumanDate(dateKey),
        items: []
      }
    }
    groups[dateKey].items.push(s)
  })

  // Sort groups by date descending
  const sortedGroups = Object.values(groups).sort((a, b) => b.date.localeCompare(a.date))

  // Sort items within each group: Pilot ASC, then Aircraft ASC
  sortedGroups.forEach(group => {
    group.items.sort((a: FlightSchedule, b: FlightSchedule) => {
      const pilotA = a.piloto?.name || ''
      const pilotB = b.piloto?.name || ''
      const pilotCmp = pilotA.localeCompare(pilotB)
      
      if (pilotCmp !== 0) return pilotCmp

      const aircraftA = a.aeronave?.name || ''
      const aircraftB = b.aeronave?.name || ''
      return aircraftA.localeCompare(aircraftB)
    })
  })

  return sortedGroups
})

function formatHumanDate(dateString: string) {
  const [year, month, day] = dateString.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const formatted = format(date, "eeee dd 'de' MMMM 'del' yyyy", { locale: es })
  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

// Pilots
const pilotsQuery = useQuery({
  queryKey: ['pilots'],
  queryFn: async () => {
    const response = await pilotsApi.getAll()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const pilotOptions = computed(() => {
  if (!pilotsQuery.data.value) return []
  return pilotsQuery.data.value.map((p: any) => ({
    value: p.id,
    label: p.name,
  }))
})

// Aircraft
const aircraftQuery = useQuery({
  queryKey: ['aircraft'],
  queryFn: async () => {
    const response = await aircraftApi.getAll()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const aircraftOptions = computed(() => {
  if (!aircraftQuery.data.value) return []
  return aircraftQuery.data.value.map((a: any) => ({
    value: a.id,
    label: `${a.name} (${a.registration})`,
  }))
})

// Farms
const fincasQuery = useQuery({
  queryKey: ['farms'],
  queryFn: async () => {
    const response = await fincasApi.getAll()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const fincaOptions = computed(() => {
  if (!fincasQuery.data.value) return []
  return fincasQuery.data.value.map((f: any) => ({
    value: f.id,
    label: `${f.name} - ${f.location_name || f.location || ''}`,
  }))
})

// Pistas
const pistasQuery = useQuery({
  queryKey: ['pistas'],
  queryFn: async () => {
    const response = await pistasApi.getActive()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const pistaOptions = computed(() => {
  if (!pistasQuery.data.value) return []
  return pistasQuery.data.value.map((p: any) => ({
    value: p.id,
    label: p.name,
  }))
})

// Zonas
const zonasQuery = useQuery({
  queryKey: ['zonas'],
  queryFn: async () => {
    const response = await zonaApi.getAll()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const zonaOptions = computed(() => {
  if (!zonasQuery.data.value) return []
  return zonasQuery.data.value.map((z: any) => ({
    value: z.id,
    label: z.name,
  }))
})

// Finca Sectors
const sectorsQuery = useQuery({
  queryKey: ['fincaSectors'],
  queryFn: async () => {
    const response = await fincaSectorsApi.getAll()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const sectorOptions = computed(() => {
  if (!sectorsQuery.data.value) return []
  return sectorsQuery.data.value.map((s: any) => ({
    value: s.id,
    label: s.name,
  }))
})

function applyFilters() {
  pagination.value.page = 1
  schedulesQuery.refetch()
}

function clearFilters() {
  filters.value = {
    date_from: subDays(new Date(), 7),
    date_to: new Date(),
    piloto_id: null,
    aeronave_id: null,
    pista_id: null,
    finca_id: null,
    zona_id: null,
    finca_sector_id: null,
    status: null,
  }
  pagination.value.page = 1
  schedulesQuery.refetch()
}

function onPage(event: any) {
  pagination.value.page = event.page + 1
  pagination.value.perPage = event.rows
  schedulesQuery.refetch()
}

function viewPrevuelo(schedule: FlightSchedule) {
  selectedScheduleId.value = schedule.id
  showPrevueloDialog.value = true
}

function viewFlightLogs(schedule: FlightSchedule) {
  selectedFlights.value = schedule.flights || []
  selectedPilotName.value = schedule.piloto?.name || '-'
  selectedAircraftName.value = `${schedule.aeronave?.name} (${schedule.aeronave?.registration})`
  showFlightLogsDialog.value = true
}

function formatDate(dateString: string) {
  if (!dateString) return '-'
  const datePart = dateString.split('T')[0]
  const [year, month, day] = datePart.split('-').map(Number)
  return format(new Date(year, month - 1, day), 'MMM dd, yyyy')
}

function getStatusLabel(status: string) {
  const labelMap: Record<string, string> = {
    scheduled: 'Programado',
    in_progress: 'En Progreso',
    completed: 'Completado',
    cancelled: 'Cancelado',
  }
  return labelMap[status] || status
}

function exportToExcel() {
  const data = schedules.value.map((s: FlightSchedule) => ({
    Fecha: formatDate(s.scheduled_date),
    Código: s.code || '',
    Pista: s.pista?.name || '',
    Piloto: s.piloto?.name || '',
    Aeronave: s.aeronave?.name || '',
    AeronaveMatricula: s.aeronave?.registration || '',
    Finca: s.finca?.name || '',
    Sector: s.finca_sector?.name || '',
    Hectáreas: s.hectares || '',
    Zona: s.zona?.name || '',
    Estado: getStatusLabel(s.status),
    Notas: s.notes || '',
  }))

  if (data.length === 0) {
    toast.add({ severity: 'warn', summary: 'Atención', detail: 'No hay datos para exportar', life: 3000 })
    return
  }

  const ws = utils.json_to_sheet(data)
  const wb = utils.book_new()
  utils.book_append_sheet(wb, ws, 'Bitácora')
  writeFile(wb, `bitacora_${format(new Date(), 'yyyy-MM-dd')}.xlsx`)
  toast.add({ severity: 'success', summary: 'Éxito', detail: 'Reporte Excel (.xlsx) descargado', life: 3000 })
}

async function exportToPdf() {
  exportingPdf.value = true
  try {
    const params: Record<string, any> = {}
    if (filters.value.date_from) {
      params.date_from = format(filters.value.date_from, 'yyyy-MM-dd')
    }
    if (filters.value.date_to) {
      params.date_to = format(filters.value.date_to, 'yyyy-MM-dd')
    }
    if (filters.value.piloto_id) params.piloto_id = filters.value.piloto_id
    if (filters.value.aeronave_id) params.aeronave_id = filters.value.aeronave_id
    if (filters.value.pista_id) params.pista_id = filters.value.pista_id
    if (filters.value.finca_id) params.finca_id = filters.value.finca_id
    if (filters.value.zona_id) params.zona_id = filters.value.zona_id
    if (filters.value.finca_sector_id) params.finca_sector_id = filters.value.finca_sector_id
    if (filters.value.status) params.status = filters.value.status

    const response = await reportsApi.downloadBitacoraPdf(params)
    const blob = new Blob([response.data], { type: 'application/pdf' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `bitacora_${format(new Date(), 'yyyy-MM-dd')}.pdf`
    link.click()
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Reporte PDF descargado', life: 3000 })
  } catch (error) {
    console.error('Error al exportar PDF:', error)
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo generar el PDF de bitácora', life: 5000 })
  } finally {
    exportingPdf.value = false
  }
}
</script>
