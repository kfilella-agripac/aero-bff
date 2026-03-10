<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Bitácora</h1>
        <p class="text-slate-600 mt-1">Registro de vuelos y prevuelos</p>
      </div>
      <div class="flex items-center gap-3">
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

    <!-- Data Table -->
    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div v-if="schedulesQuery.isLoading.value" class="p-6">
        <Skeleton height="400px" borderRadius="12px" />
      </div>
      <div v-else>
        <DataTable
          :value="schedules"
          :rows="pagination.perPage"
          :paginator="true"
          :rowsPerPageOptions="[10, 20, 50, 100]"
          :totalRecords="pagination.total"
          :lazy="true"
          :first="(pagination.page - 1) * pagination.perPage"
          @page="onPage"
          @sort="onSort"
          :sortField="sorting.sortField"
          :sortOrder="sorting.sortOrder"
          stripedRows
          class="text-sm"
        >
          <Column field="scheduled_date" header="Fecha" sortable>
            <template #body="{ data }">
              {{ formatDate(data.scheduled_date) }}
            </template>
          </Column>
          <Column field="code" header="Código" sortable>
            <template #body="{ data }">
              {{ data.code || '-' }}
            </template>
          </Column>
          <Column field="pista.name" header="Pista" sortable>
            <template #body="{ data }">
              {{ data.pista?.name || '-' }}
            </template>
          </Column>
          <Column field="piloto.name" header="Piloto" sortable>
            <template #body="{ data }">
              {{ data.piloto?.name || '-' }}
            </template>
          </Column>
          <Column field="aeronave.name" header="Aeronave" sortable>
            <template #body="{ data }">
              <div class="flex items-center gap-2">
                <span>{{ data.aeronave?.name || '-' }}</span>
                <span v-if="data.aeronave?.registration" class="text-xs text-slate-500">
                  ({{ data.aeronave.registration }})
                </span>
              </div>
            </template>
          </Column>
          <Column header="Finca" sortable field="finca.name">
            <template #body="{ data }">
              <div class="flex items-center gap-1">
                <span>{{ data.finca?.name || '-' }}</span>
                <span v-if="data.finca_sector" class="text-slate-500 text-xs">
                  ({{ data.finca_sector.name }})
                </span>
              </div>
            </template>
          </Column>
          <Column field="hectares" header="Hectáreas" sortable>
            <template #body="{ data }">
              {{ data.hectares ? `${data.hectares} has` : '-' }}
            </template>
          </Column>
          <Column field="zona.name" header="Zona" sortable>
            <template #body="{ data }">
              {{ data.zona?.name || '-' }}
            </template>
          </Column>
          <Column field="status" header="Estado" sortable>
            <template #body="{ data }">
              <Tag :severity="getStatusSeverity(data.status)" :value="getStatusLabel(data.status)" />
            </template>
          </Column>
<Column header="Prevuelo">
            <template #body="{ data }">
              <div 
                v-if="data.airworthiness === 'ok'" 
                class="flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium cursor-pointer hover:bg-green-200 transition-colors"
                @click="viewPrevuelo(data)"
              >
                <i class="pi pi-check-circle text-xs"></i>
                Apto
              </div>
              <div 
                v-else-if="data.airworthiness === 'not_ok'" 
                class="flex items-center gap-1 px-2 py-1 rounded-full bg-red-100 text-red-700 text-xs font-medium cursor-pointer hover:bg-red-200 transition-colors"
                @click="viewPrevuelo(data)"
              >
                <i class="pi pi-times-circle text-xs"></i>
                No Apto
              </div>
              <span v-else class="text-slate-400 text-xs">N/A</span>
            </template>
          </Column>

          <template #empty>
            <div class="text-center py-12">
              <i class="pi pi-book text-6xl text-slate-300 mb-4 block"></i>
              <p class="text-slate-500 font-medium">No hay registros para los filtros seleccionados</p>
            </div>
          </template>
        </DataTable>
      </div>
    </div>

    <!-- Prevuelo Viewer Dialog -->
    <PrevueloViewerDialog
      v-model:visible="showPrevueloDialog"
      :schedule-id="selectedScheduleId"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { format, subDays } from 'date-fns'
import { schedulesApi } from '@/api/schedules'
import { pilotsApi } from '@/api/pilots'
import { aircraftApi } from '@/api/aircraft'
import { fincasApi } from '@/api/fincas'
import { pistasApi } from '@/api/pistas'
import { zonaApi } from '@/api/zonas'
import { fincaSectorsApi } from '@/api/fincaSectors'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Skeleton from 'primevue/skeleton'
import Calendar from 'primevue/calendar'
import Dropdown from 'primevue/dropdown'
import PrevueloViewerDialog from '@/components/bitacora/PrevueloViewerDialog.vue'
import type { FlightSchedule } from '@/types/schedule'

const showPrevueloDialog = ref(false)
const selectedScheduleId = ref<number | null>(null)

const pagination = ref({
  page: 1,
  perPage: 20,
  total: 0,
})

const sorting = ref({
  sortField: 'scheduled_date',
  sortOrder: -1,
})

const filters = ref({
  date_from: subDays(new Date(), 7) as Date | null,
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
    
    const response = await schedulesApi.getAll(params)
    pagination.value.total = response.data.total
    return response.data.data
  },
  staleTime: 0,
  gcTime: 0,
})

const schedules = computed(() => schedulesQuery.data.value || [])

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

function onSort(event: any) {
  sorting.value.sortField = event.sortField
  sorting.value.sortOrder = event.sortOrder
  pagination.value.page = 1
  schedulesQuery.refetch()
}

function viewPrevuelo(schedule: FlightSchedule) {
  selectedScheduleId.value = schedule.id
  showPrevueloDialog.value = true
}

function formatDate(dateString: string) {
  if (!dateString) return '-'
  const datePart = dateString.split('T')[0]
  const [year, month, day] = datePart.split('-').map(Number)
  return format(new Date(year, month - 1, day), 'MMM dd, yyyy')
}

function getStatusSeverity(status: string) {
  const severityMap: Record<string, string> = {
    scheduled: 'info',
    in_progress: 'warn',
    completed: 'success',
    cancelled: 'danger',
  }
  return severityMap[status] || 'info'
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
    return
  }

  const headers = Object.keys(data[0])
  const csvRows = [
    headers.join(','),
    ...data.map((row: any) => 
      headers.map(header => {
        const value = row[header]
        const stringValue = String(value ?? '')
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
          return `"${stringValue.replace(/"/g, '""')}"`
        }
        return stringValue
      }).join(',')
    )
  ]
  
  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `bitacora_${format(new Date(), 'yyyy-MM-dd')}.csv`
  link.click()
}
</script>
