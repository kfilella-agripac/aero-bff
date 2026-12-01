<script setup lang="ts">
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { novedadesApi } from '@/api/novedades'
import type { Novedad } from '@/api/novedades'
import { novedadTiposApi } from '@/api/novedadTipos'
import { FilterMatchMode } from '@primevue/core/api'
import { ref, computed, watch } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import { useRouter } from 'vue-router'
import { aircraftApi } from '@/api/aircraft'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Dialog from 'primevue/dialog'
import Tag from 'primevue/tag'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import MultiSelect from 'primevue/multiselect'
import DatePicker from 'primevue/datepicker'

const queryClient = useQueryClient()
const confirm = useConfirm()
const toast = useToast()
const router = useRouter()

function resolveDocumentUrl(doc: { path: string; url?: string }): string {
  if (doc.url) return doc.url
  const prefix = import.meta.env.VITE_S3_PUBLIC_URL || ''
  if (doc.path.startsWith('http')) return doc.path
  return `${prefix}/${doc.path}`.replace(/\/+/g, '/').replace(/^https:\//, 'https://')
}

// Función auxiliar para obtener el rango inicial de 7 días (hoy inclusive)
function getInitialDates() {
  const to = new Date()
  const from = new Date()
  from.setDate(from.getDate() - 6)
  return { from, to }
}

const initialDates = getInitialDates()

// Filtros Reactivos
const selectedEntityType = ref<'all' | 'aeronave' | 'flight_schedule'>('all')
const selectedAircraftIds = ref<number[]>([])
const selectedNovedadTipoId = ref<number | null>(null)
const dateFrom = ref<Date | null>(initialDates.from)
const dateTo = ref<Date | null>(initialDates.to)

// Limpiar multiselector de aeronaves si la entidad cambia
watch(selectedEntityType, (val) => {
  if (val !== 'aeronave') {
    selectedAircraftIds.value = []
  }
})

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

// Opciones de Tipo de Entidad
const entityTypeOptions = [
  { label: 'Todas las Entidades', value: 'all' },
  { label: '✈️ Aeronaves', value: 'aeronave' },
  { label: '📅 Programaciones de Vuelo', value: 'flight_schedule' }
]

// Query para Lista de Aeronaves
const { data: rawAircraftData } = useQuery({
  queryKey: ['aircraft-list'],
  queryFn: async () => {
    const res = await aircraftApi.getAll()
    return Array.isArray(res) ? res : (res as any)?.data || []
  }
})

const aircraftList = computed(() => {
  if (Array.isArray(rawAircraftData.value)) return rawAircraftData.value
  return (rawAircraftData.value as any)?.data || []
})

// Query para Tipos de Novedad
const { data: novedadTipos } = useQuery({
  queryKey: ['novedad-tipos'],
  queryFn: () => novedadTiposApi.getAll()
})

function getNovedadTipoById(id: number) {
  return novedadTipos.value?.find(t => t.id === id)
}

// Formateador para parámetros de consulta API (YYYY-MM-DD)
function formatDateParam(date: Date | null): string | undefined {
  if (!date) return undefined
  const yyyy = date.getFullYear()
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

// Query Principal de Novedades con Filtros Integrados
const { data: novedades, isLoading } = useQuery({
  queryKey: ['novedades', selectedEntityType, selectedAircraftIds, selectedNovedadTipoId, dateFrom, dateTo],
  queryFn: () => novedadesApi.getAll({
    entity_type: selectedEntityType.value !== 'all' ? selectedEntityType.value : undefined,
    aeronave_ids: selectedEntityType.value === 'aeronave' && selectedAircraftIds.value.length ? selectedAircraftIds.value.join(',') : undefined,
    novedad_tipo_id: selectedNovedadTipoId.value || undefined,
    date_from: formatDateParam(dateFrom.value),
    date_to: formatDateParam(dateTo.value),
  })
})

function clearFilters() {
  selectedEntityType.value = 'all'
  selectedAircraftIds.value = []
  selectedNovedadTipoId.value = null
  const dates = getInitialDates()
  dateFrom.value = dates.from
  dateTo.value = dates.to
  filters.value.global.value = null
}

const activeFiltersCount = computed(() => {
  let count = 0
  if (selectedEntityType.value !== 'all') count++
  if (selectedAircraftIds.value.length > 0) count++
  if (selectedNovedadTipoId.value !== null) count++
  if (dateFrom.value !== null) count++
  if (dateTo.value !== null) count++
  if (filters.value.global.value) count++
  return count
})

const showEntityDialog = ref(false)
const selectedEntityTypeModal = ref<'aeronave' | 'flight_schedule' | null>(null)
const selectedEntityDataModal = ref<any>(null)

const deleteMutation = useMutation({
  mutationFn: (id: number) => novedadesApi.delete(id),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['novedades'] })
    queryClient.invalidateQueries({ queryKey: ['tachometer-jumps'] })
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Novedad eliminada', life: 3000 })
  },
  onError: (error: any) => {
    const detail = error?.response?.data?.message || 'No se pudo eliminar la novedad'
    toast.add({ severity: 'error', summary: 'Error', detail, life: 5000 })
  }
})

const confirmDelete = (novedad: Novedad) => {
  confirm.require({
    message: '¿Estás seguro que deseas eliminar esta novedad? Esto también podría deshacer el salto de tacómetro.',
    header: 'Confirmar Eliminación',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    accept: () => {
      deleteMutation.mutate(novedad.id)
    }
  })
}

const openEdit = (novedad: Novedad) => {
  router.push(`/novedades/editar/${novedad.id}`)
}

const formatDate = (date?: string | null) => {
  if (!date) return 'N/A'
  const d = new Date(date)
  if (isNaN(d.getTime())) return date
  return d.toLocaleString('es-ES', { 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit', 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

const formatDateOnly = (date?: string | null) => {
  if (!date) return 'N/A'
  const d = new Date(date)
  if (isNaN(d.getTime())) return date
  return d.toLocaleDateString('es-ES', { 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit'
  })
}

function getEntityInfo(novedad: Novedad) {
  // Check if novedable is FlightSchedule
  const type = novedad.novedable_type || ''
  if (type.includes('FlightSchedule') || (!novedad.aeronave_id && novedad.novedable)) {
    const schedule = novedad.novedable || {}
    const codeStr = schedule.code ? `#${schedule.code}` : `Programación #${schedule.id || ''}`
    return {
      type: 'flight_schedule' as const,
      label: `Vuelo ${codeStr}`,
      icon: 'pi pi-calendar',
      severity: 'info' as const,
      data: schedule,
    }
  }

  // Check if novedable or direct relation is Aeronave
  const aircraft = (type.includes('Aeronave') ? novedad.novedable : null) || novedad.aeronave
  if (aircraft) {
    return {
      type: 'aeronave' as const,
      label: `Aeronave ${aircraft.registration || aircraft.name || ''}`,
      icon: 'pi pi-send',
      severity: 'success' as const,
      data: aircraft,
    }
  }

  return {
    type: 'aeronave' as const,
    label: 'Sin entidad',
    icon: 'pi pi-info-circle',
    severity: 'secondary' as const,
    data: null,
  }
}

function openEntityModal(novedad: Novedad) {
  const info = getEntityInfo(novedad)
  if (!info.data) return
  selectedEntityTypeModal.value = info.type
  selectedEntityDataModal.value = info.data
  showEntityDialog.value = true
}
</script>

<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Bitácora de Novedades</h1>
        <p class="text-slate-600 mt-1">Registro de novedades operativas, mantenimiento y bloqueo de vuelos</p>
      </div>
      <Button label="Registrar Novedad" icon="pi pi-plus" @click="$router.push('/novedades/nuevo')" class="bg-blue-600 hover:bg-blue-700 border-blue-600" />
    </div>

    <!-- Panel de Filtros -->
    <div class="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <!-- Búsqueda Rápida & Filtros -->
        <div class="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
          <!-- Búsqueda Global -->
          <IconField iconPosition="left" class="w-full sm:w-64">
            <InputIcon class="pi pi-search" />
            <InputText v-model="filters['global'].value" placeholder="Buscar en bitácora..." class="w-full" />
          </IconField>

          <!-- Filtro por Entidad -->
          <Select
            v-model="selectedEntityType"
            :options="entityTypeOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Entidad"
            class="w-full sm:w-56"
          />

          <!-- Filtro Dinámico por Aeronaves (Multiselector cuando Entidad = Aeronave) -->
          <MultiSelect
            v-if="selectedEntityType === 'aeronave'"
            v-model="selectedAircraftIds"
            :options="aircraftList || []"
            optionLabel="registration"
            optionValue="id"
            placeholder="Seleccionar Aeronaves"
            :maxSelectedLabels="2"
            selectedItemsLabel="{0} aeronaves seleccionadas"
            class="w-full sm:w-64"
          >
            <template #option="slotProps">
              <div class="flex items-center gap-2">
                <span class="font-medium text-slate-800">{{ slotProps.option.registration }}</span>
                <span v-if="slotProps.option.name" class="text-xs text-slate-500">({{ slotProps.option.name }})</span>
              </div>
            </template>
          </MultiSelect>

          <!-- Filtro por Tipo de Novedad (con Badges de Categoría) -->
          <Select
            v-model="selectedNovedadTipoId"
            :options="novedadTipos || []"
            optionLabel="nombre"
            optionValue="id"
            placeholder="Todos los Tipos"
            showClear
            class="w-full sm:w-72"
          >
            <template #value="slotProps">
              <div v-if="slotProps.value" class="flex items-center gap-2">
                <span>{{ getNovedadTipoById(slotProps.value)?.nombre }}</span>
                <Tag v-if="getNovedadTipoById(slotProps.value)?.es_bloqueo_vuelo" severity="danger" value="Bloqueo" class="text-[10px]" />
                <Tag v-else-if="getNovedadTipoById(slotProps.value)?.justifica_salto_tacometro" severity="warn" value="Salto Tacómetro" class="text-[10px]" />
                <Tag v-else severity="secondary" value="Regular" class="text-[10px]" />
              </div>
              <span v-else>{{ slotProps.placeholder }}</span>
            </template>
            <template #option="slotProps">
              <div class="flex items-center justify-between w-full gap-2 py-0.5">
                <span class="font-medium text-slate-800">{{ slotProps.option.nombre }}</span>
                <Tag v-if="slotProps.option.es_bloqueo_vuelo" severity="danger" value="Bloqueo" class="text-[10px]" />
                <Tag v-else-if="slotProps.option.justifica_salto_tacometro" severity="warn" value="Salto Tacómetro" class="text-[10px]" />
                <Tag v-else severity="secondary" value="Regular" class="text-[10px]" />
              </div>
            </template>
          </Select>

          <!-- Filtro por Fecha Desde -->
          <DatePicker
            v-model="dateFrom"
            placeholder="Fecha Desde"
            dateFormat="dd/mm/yy"
            showIcon
            showButtonBar
            class="w-full sm:w-40"
          />

          <!-- Filtro por Fecha Hasta -->
          <DatePicker
            v-model="dateTo"
            placeholder="Fecha Hasta"
            dateFormat="dd/mm/yy"
            showIcon
            showButtonBar
            class="w-full sm:w-40"
          />
        </div>

        <!-- Botón Limpiar Filtros -->
        <div class="flex items-center gap-2">
          <Button
            v-if="activeFiltersCount > 0"
            label="Limpiar Filtros"
            icon="pi pi-filter-slash"
            severity="secondary"
            outlined
            @click="clearFilters"
            size="small"
          />
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <DataTable :value="novedades" :loading="isLoading" dataKey="id" :filters="filters" filterDisplay="menu"
        :globalFilterFields="['aeronave.registration', 'novedad_tipo.nombre', 'descripcion', 'user.name']" responsiveLayout="scroll"
        stripedRows class="text-sm" :rows="10" :paginator="true">

        <Column field="fecha" header="Fecha" sortable>
          <template #body="slotProps">
            {{ formatDate(slotProps.data.fecha) }}
          </template>
        </Column>

        <!-- Columna Entidad -->
        <Column header="Entidad" sortable>
          <template #body="slotProps">
            <Button
              v-if="getEntityInfo(slotProps.data).data"
              :label="getEntityInfo(slotProps.data).label"
              :icon="getEntityInfo(slotProps.data).icon"
              size="small"
              text
              rounded
              :severity="getEntityInfo(slotProps.data).severity"
              class="font-semibold"
              @click="openEntityModal(slotProps.data)"
              v-tooltip.top="'Ver detalles de la entidad'"
            />
            <span v-else class="text-slate-400 italic text-xs">N/A</span>
          </template>
        </Column>

        <Column field="novedad_tipo.nombre" header="Tipo de Novedad" sortable>
          <template #body="slotProps">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="font-bold text-slate-800 mr-1">{{ slotProps.data.novedad_tipo?.nombre }}</span>
              <Tag v-if="slotProps.data.novedad_tipo?.es_bloqueo_vuelo" severity="danger" value="Bloqueo Vuelo" />
              <Tag v-if="slotProps.data.novedad_tipo?.justifica_salto_tacometro" severity="warn" value="Salto Tacómetro" />
            </div>
          </template>
        </Column>

        <Column header="Salto Tacómetro">
          <template #body="slotProps">
            <div v-if="slotProps.data.novedad_tipo?.justifica_salto_tacometro">
              <span class="font-bold text-red-500">{{ slotProps.data.tacometro_anterior }}</span>
              <i class="pi pi-arrow-right mx-2 text-gray-400"></i>
              <span class="font-bold text-green-500">{{ slotProps.data.tacometro_nuevo }}</span>
            </div>
            <div v-else>
              <span class="text-gray-400">No aplica</span>
            </div>
          </template>
        </Column>

        <Column field="descripcion" header="Descripción / Observación">
          <template #body="slotProps">
            <div class="flex flex-col gap-1">
              <span>{{ slotProps.data.descripcion || 'Sin descripción' }}</span>
              <div v-if="slotProps.data.documents && slotProps.data.documents.length > 0" class="flex flex-wrap gap-1 mt-1">
                <a
                  v-for="doc in slotProps.data.documents"
                  :key="doc.id"
                  :href="resolveDocumentUrl(doc)"
                  target="_blank"
                  class="text-xs text-blue-600 hover:underline flex items-center gap-1 bg-slate-50 px-2 py-0.5 rounded border border-slate-200"
                >
                  <i class="pi pi-paperclip text-[10px]"></i>
                  {{ doc.filename }}
                </a>
              </div>
            </div>
          </template>
        </Column>

        <Column field="user.name" header="Registrado Por" />

        <Column header="Acciones" :exportable="false" style="min-width: 8rem">
          <template #body="slotProps">
            <Button icon="pi pi-pencil" outlined rounded class="mr-2" @click="openEdit(slotProps.data)" v-tooltip.top="'Editar'" />
            <Button icon="pi pi-trash" outlined rounded severity="danger" @click="confirmDelete(slotProps.data)" v-tooltip.top="'Eliminar'" />
          </template>
        </Column>
      </DataTable>
    </div>

    <!-- Popup de Detalles de la Entidad -->
    <Dialog
      v-model:visible="showEntityDialog"
      :header="selectedEntityTypeModal === 'aeronave' ? 'Detalles de la Aeronave' : 'Detalles de la Programación de Vuelo'"
      modal
      :style="{ width: '560px' }"
    >
      <div v-if="selectedEntityDataModal" class="space-y-4 pt-2">
        <!-- DETALLES DE AERONAVE -->
        <template v-if="selectedEntityTypeModal === 'aeronave'">
          <div class="flex items-center gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <i class="pi pi-send text-2xl text-blue-600"></i>
            <div>
              <h3 class="font-bold text-lg text-blue-900">{{ selectedEntityDataModal.registration }} - {{ selectedEntityDataModal.name }}</h3>
              <p class="text-xs text-blue-700">Modelo: {{ selectedEntityDataModal.model || 'N/A' }} | Tipo: {{ selectedEntityDataModal.aircraft_type || 'N/A' }}</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4 text-sm">
            <div class="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span class="text-xs font-bold text-slate-500 uppercase block mb-1">Código SAP</span>
              <span class="font-bold text-slate-800">{{ selectedEntityDataModal.sap_code || 'N/A' }}</span>
            </div>
            <div class="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span class="text-xs font-bold text-slate-500 uppercase block mb-1">Tacómetro Actual</span>
              <span class="font-bold text-slate-800">{{ selectedEntityDataModal.tacometro ?? '0.00' }} hrs</span>
            </div>
            <div class="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span class="text-xs font-bold text-slate-500 uppercase block mb-1">Vencimiento Registro</span>
              <span class="font-medium text-slate-800">{{ formatDateOnly(selectedEntityDataModal.registration_expiry_date) }}</span>
            </div>
            <div class="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span class="text-xs font-bold text-slate-500 uppercase block mb-1">Último Mantenimiento</span>
              <span class="font-medium text-slate-800">{{ formatDateOnly(selectedEntityDataModal.last_maintenance_date) }}</span>
            </div>
          </div>
        </template>

        <!-- DETALLES DE FLIGHT SCHEDULE -->
        <template v-else-if="selectedEntityTypeModal === 'flight_schedule'">
          <div class="flex items-center justify-between p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <div class="flex items-center gap-3">
              <i class="pi pi-calendar text-2xl text-amber-600"></i>
              <div>
                <h3 class="font-bold text-lg text-amber-900">Programación #{{ selectedEntityDataModal.code || selectedEntityDataModal.id }}</h3>
                <p class="text-xs text-amber-700">Fecha: {{ formatDateOnly(selectedEntityDataModal.scheduled_date) }}</p>
              </div>
            </div>
            <Tag
              :severity="selectedEntityDataModal.is_blocked ? 'danger' : selectedEntityDataModal.approval_status === 'approved' ? 'success' : 'warn'"
              :value="selectedEntityDataModal.is_blocked ? 'BLOQUEADO' : selectedEntityDataModal.approval_status?.toUpperCase()"
            />
          </div>

          <div v-if="selectedEntityDataModal.is_blocked" class="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
            <span class="font-bold block mb-1">Motivo de Bloqueo:</span>
            {{ selectedEntityDataModal.block_reason || 'Sin motivo detallado' }}
          </div>

          <div class="grid grid-cols-2 gap-3 text-sm">
            <div class="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span class="text-xs font-bold text-slate-500 uppercase block mb-1">Pista</span>
              <span class="font-bold text-slate-800">{{ selectedEntityDataModal.pista?.name || 'N/A' }}</span>
            </div>
            <div class="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span class="text-xs font-bold text-slate-500 uppercase block mb-1">Finca / Sector</span>
              <span class="font-bold text-slate-800">{{ selectedEntityDataModal.finca?.name || 'N/A' }} {{ selectedEntityDataModal.sector ? `(${selectedEntityDataModal.sector.name})` : '' }}</span>
            </div>
            <div class="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span class="text-xs font-bold text-slate-500 uppercase block mb-1">Piloto Asignado</span>
              <span class="font-bold text-slate-800">{{ selectedEntityDataModal.piloto?.name || 'Por asignar' }}</span>
            </div>
            <div class="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span class="text-xs font-bold text-slate-500 uppercase block mb-1">Aeronave Asignada</span>
              <span class="font-bold text-slate-800">{{ selectedEntityDataModal.aeronave?.registration || 'Por asignar' }}</span>
            </div>
          </div>

          <div v-if="selectedEntityDataModal.products && selectedEntityDataModal.products.length > 0" class="mt-2">
            <span class="text-xs font-bold text-slate-600 uppercase block mb-2">Productos Agroquímicos</span>
            <ul class="space-y-1 text-xs">
              <li v-for="prod in selectedEntityDataModal.products" :key="prod.id" class="flex justify-between bg-slate-50 p-2 rounded border border-slate-200">
                <span class="font-medium text-slate-800">{{ prod.name }}</span>
                <span class="text-slate-600 font-bold">Dosis: {{ prod.pivot?.dose }} | Cantidad: {{ prod.pivot?.quantity }}</span>
              </li>
            </ul>
          </div>
        </template>
      </div>

      <template #footer>
        <Button label="Cerrar" icon="pi pi-check" severity="secondary" @click="showEntityDialog = false" />
      </template>
    </Dialog>
  </div>
</template>
