<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { reportsApi } from '@/api/reports'
import { aircraftApi } from '@/api/aircraft'
import { FilterMatchMode } from '@primevue/core/api'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import DatePicker from 'primevue/datepicker'
import Dropdown from 'primevue/dropdown'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

const queryFilters = ref({
  date_from: new Date(new Date().setDate(new Date().getDate() - 30)),
  date_to: new Date(),
  aeronave_id: null as number | null,
  reason_type: null as string | null
})

const detailDialog = ref(false)
const selectedDetail = ref<any>(null)

const { data: aeronavesResponse, isLoading: loadingAeronaves } = useQuery({
  queryKey: ['aeronaves'],
  queryFn: () => aircraftApi.getAll()
})

const aeronaves = computed(() => aeronavesResponse.value?.data || [])

const { data: jumps, isLoading, refetch } = useQuery({
  queryKey: ['tachometer-jumps', queryFilters],
  queryFn: () => {
    return reportsApi.getTachometerJumps({
      date_from: queryFilters.value.date_from?.toISOString().split('T')[0],
      date_to: queryFilters.value.date_to?.toISOString().split('T')[0],
      aeronave_id: queryFilters.value.aeronave_id || undefined,
      reason_type: queryFilters.value.reason_type || undefined
    })
  }
})

const reasonTypes = [
  { label: 'Todos', value: null },
  { label: 'Vuelos', value: 'vuelo' },
  { label: 'Novedades', value: 'novedad' }
]

const applyFilters = () => {
  refetch()
}

const openDetail = (data: any) => {
  selectedDetail.value = data
  detailDialog.value = true
}

const formatDate = (date: string) => {
  const d = new Date(date)
  if (isNaN(d.getTime())) return date
  return d.toLocaleDateString('es-ES', { timeZone: 'UTC' })
}
</script>

<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Reporte de Saltos de Tacómetro</h1>
        <p class="text-slate-600 mt-1">Consulta el historial de movimientos de tacómetro por aeronave</p>
      </div>
    </div>

    <!-- Filtros -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 bg-gray-50 p-4 rounded-lg">
      <div class="field">
        <label class="font-bold block mb-2">Desde</label>
        <DatePicker v-model="queryFilters.date_from" dateFormat="dd/mm/yy" class="w-full" />
      </div>
      <div class="field">
        <label class="font-bold block mb-2">Hasta</label>
        <DatePicker v-model="queryFilters.date_to" dateFormat="dd/mm/yy" class="w-full" />
      </div>
      <div class="field">
        <label class="font-bold block mb-2">Aeronave</label>
        <Dropdown v-model="queryFilters.aeronave_id" :options="aeronaves" optionLabel="registration"
          optionValue="id" placeholder="Todas" showClear :loading="loadingAeronaves" class="w-full">
          <template #option="slotProps">
            {{ slotProps.option.registration }}
          </template>
        </Dropdown>
      </div>
      <div class="field">
        <label class="font-bold block mb-2">Tipo de Origen</label>
        <Dropdown v-model="queryFilters.reason_type" :options="reasonTypes" optionLabel="label"
          optionValue="value" class="w-full" />
      </div>
      <div class="md:col-span-4 flex justify-end">
        <Button label="Aplicar Filtros" icon="pi pi-filter" @click="applyFilters" />
      </div>
    </div>

    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <DataTable :value="jumps?.data?.data || jumps?.data" :loading="isLoading" :filters="filters" filterDisplay="menu"
        :globalFilterFields="['aeronave', 'reason', 'details']" responsiveLayout="scroll" stripedRows class="text-sm" :rows="10" :paginator="true">
        
        <template #header>
          <div class="flex justify-end p-2">
            <IconField iconPosition="left">
              <InputIcon class="pi pi-search" />
              <InputText v-model="filters['global'].value" placeholder="Buscar..." />
            </IconField>
          </div>
        </template>

      <Column field="date" header="Fecha" sortable>
        <template #body="slotProps">
          {{ formatDate(slotProps.data.date) }} {{ slotProps.data.time }}
        </template>
      </Column>
      <Column field="aeronave" header="Aeronave" sortable />
      <Column header="Salto (Inicio -> Fin)">
        <template #body="slotProps">
          <span class="font-mono text-sm">
            {{ slotProps.data.start_tachometer.toFixed(2) }} 
            <i class="pi pi-arrow-right mx-1 text-xs"></i> 
            {{ slotProps.data.end_tachometer.toFixed(2) }}
          </span>
        </template>
      </Column>
      <Column field="jump" header="Horas" sortable>
        <template #body="slotProps">
          <Tag :severity="slotProps.data.jump > 0 ? 'info' : 'secondary'" :value="slotProps.data.jump.toFixed(2)" />
        </template>
      </Column>
      <Column field="reason" header="Origen" sortable>
        <template #body="slotProps">
          <span :class="{'font-bold text-red-600': slotProps.data.reason.startsWith('Novedad')}">
            {{ slotProps.data.reason }}
          </span>
          <Tag v-if="slotProps.data.is_unexpected" value="Inesperado" severity="danger" class="ml-2" />
        </template>
      </Column>
      <Column field="details" header="Detalles">
        <template #body="slotProps">
          <div class="flex items-center gap-2">
            <span class="truncate max-w-[150px]" :title="slotProps.data.details">{{ slotProps.data.details }}</span>
            <Button icon="pi pi-eye" text rounded severity="info" @click="openDetail(slotProps.data)" />
          </div>
        </template>
      </Column>
    </DataTable>
    </div>

    <!-- Modal de Detalles -->
    <Dialog v-model:visible="detailDialog" modal header="Detalles del Movimiento" :style="{ width: '50rem' }">
      <div v-if="selectedDetail" class="space-y-4">
        <!-- Encabezado con Aeronave y Salto -->
        <div class="flex justify-between bg-gray-50 p-4 rounded-lg">
          <div>
            <h3 class="font-bold text-gray-700">Aeronave</h3>
            <p>{{ selectedDetail.aeronave }}</p>
          </div>
          <div class="text-right">
            <h3 class="font-bold text-gray-700">Salto</h3>
            <p>
              {{ selectedDetail.start_tachometer.toFixed(2) }} 
              <i class="pi pi-arrow-right mx-1 text-xs"></i> 
              {{ selectedDetail.end_tachometer.toFixed(2) }}
            </p>
          </div>
        </div>
        
        <div class="grid grid-cols-2 gap-4">
          <div>
            <span class="font-bold text-gray-600 block text-sm">Origen</span>
            <Tag :severity="selectedDetail.reason.startsWith('Novedad') ? 'danger' : 'info'" :value="selectedDetail.reason" />
          </div>
          <div>
            <span class="font-bold text-gray-600 block text-sm">Fecha de Registro</span>
            <span>{{ formatDate(selectedDetail.date) }} {{ selectedDetail.time }}</span>
          </div>
        </div>

        <div>
          <span class="font-bold text-gray-600 block text-sm mb-1">Descripción / Observaciones</span>
          <div class="bg-gray-100 p-3 rounded text-gray-800 whitespace-pre-wrap">
            {{ selectedDetail.details || 'Sin observaciones' }}
          </div>
        </div>
      </div>
      <template #footer>
        <Button label="Cerrar" icon="pi pi-times" @click="detailDialog = false" text />
      </template>
    </Dialog>
  </div>
</template>
