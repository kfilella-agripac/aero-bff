<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { reportsApi } from '@/api/reports'
import { aircraftApi } from '@/api/aircraft'
import { useToast } from 'primevue/usetoast'
import { FilterMatchMode } from '@primevue/core/api'
import * as XLSX from 'xlsx'
import DateRangeSelector from '@/components/reports/DateRangeSelector.vue'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Dropdown from 'primevue/dropdown'
import MultiSelect from 'primevue/multiselect'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'
import Accordion from 'primevue/accordion'
import AccordionTab from 'primevue/accordiontab'

const toast = useToast()

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

const dateRange = ref<{ dateFrom?: Date; dateTo?: Date }>({})

const queryFilters = ref({
  date_from: undefined as Date | undefined,
  date_to: undefined as Date | undefined,
  aeronave_ids: [] as number[],
  reason_type: null as string | null
})

const detailDialog = ref(false)
const selectedDetail = ref<any>(null)
const downloadingPdf = ref(false)

const { data: aeronavesResponse, isLoading: loadingAeronaves } = useQuery({
  queryKey: ['aeronaves'],
  queryFn: () => aircraftApi.getAll()
})

const aeronaves = computed(() => aeronavesResponse.value?.data || [])
const aeronavesOptions = computed(() => {
  return aeronaves.value.map((a: any) => ({
    ...a,
    label: a.name && a.registration ? `${a.name} (${a.registration})` : (a.name || a.registration || 'Desconocida')
  }))
})

const formatDateStr = (d?: Date) => {
  if (!d) return undefined
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const { data: jumps, isLoading, isFetching, refetch } = useQuery({
  queryKey: ['tachometer-jumps', queryFilters],
  queryFn: () => {
    return reportsApi.getTachometerJumps({
      date_from: formatDateStr(queryFilters.value.date_from),
      date_to: formatDateStr(queryFilters.value.date_to),
      aeronave_ids: queryFilters.value.aeronave_ids?.length ? queryFilters.value.aeronave_ids : undefined,
      reason_type: queryFilters.value.reason_type || undefined
    })
  }
})

const rawJumpsData = computed(() => jumps.value?.data?.data || jumps.value?.data || [])

const groupedJumps = computed(() => {
  const raw = rawJumpsData.value
  const groups: Record<string, any[]> = {}
  
  raw.forEach((item: any) => {
    const key = item.aeronave || 'Desconocida'
    if (!groups[key]) groups[key] = []
    groups[key].push(item)
  })

  // Sort items within each aircraft group descending by end_tachometer (highest/latest engine hours first)
  Object.keys(groups).forEach(key => {
    groups[key].sort((a, b) => {
      return (Number(b.end_tachometer) || 0) - (Number(a.end_tachometer) || 0)
    })
  })

  return groups
})

const reasonTypes = [
  { label: 'Todos los Orígenes', value: null },
  { label: 'Vuelos', value: 'vuelo' },
  { label: 'Novedades', value: 'novedad' }
]

const handleDateRangeApply = (val: { dateFrom?: Date; dateTo?: Date }) => {
  queryFilters.value.date_from = val.dateFrom
  queryFilters.value.date_to = val.dateTo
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

const exportExcel = () => {
  const raw = rawJumpsData.value
  if (!raw.length) {
    toast.add({ severity: 'warn', summary: 'Atención', detail: 'No hay datos para exportar', life: 3000 })
    return
  }

  const exportData = raw.map((item: any) => ({
    'Aeronave': item.aeronave,
    'Fecha': `${formatDate(item.date)} ${item.time || ''}`,
    'Tacómetro Inicial': item.start_tachometer,
    'Tacómetro Final': item.end_tachometer,
    'Salto (Horas)': item.jump,
    'Origen / Motivo': item.reason,
    'Reportado Por': item.reported_by ? `${item.reported_by} (${item.reporter_role || 'Usuario'})` : 'N/A',
    'Código SAP': item.codigo_sap || 'N/A',
    'Detalles / Observaciones': item.details || ''
  }))

  const worksheet = XLSX.utils.json_to_sheet(exportData)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Saltos de Tacómetro')
  XLSX.writeFile(workbook, `reporte-saltos-tacometro-${new Date().toISOString().slice(0, 10)}.xlsx`)
}

const downloadPdf = async () => {
  downloadingPdf.value = true
  try {
    const params = {
      date_from: formatDateStr(queryFilters.value.date_from),
      date_to: formatDateStr(queryFilters.value.date_to),
      aeronave_ids: queryFilters.value.aeronave_ids?.length ? queryFilters.value.aeronave_ids : undefined,
      reason_type: queryFilters.value.reason_type || undefined
    }
    const response = await reportsApi.downloadTachometerJumpsPdf(params)
    const blob = new Blob([response.data], { type: 'application/pdf' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `reporte-saltos-tacometro-${new Date().toISOString().slice(0, 10)}.pdf`)
    document.body.appendChild(link)
    link.click()
    link.remove()
  } catch (e) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo descargar el archivo PDF', life: 3000 })
  } finally {
    downloadingPdf.value = false
  }
}
</script>

<template>
  <div class="p-6">
    <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Reporte de Saltos de Tacómetro</h1>
        <p class="text-slate-600 mt-1">Historial cronológico descendente de movimientos de tacómetro agrupados por aeronave</p>
      </div>
      <div class="flex gap-2">
        <Button label="Exportar Excel" icon="pi pi-file-excel" severity="success" outlined @click="exportExcel" :disabled="!rawJumpsData.length" />
        <Button label="Exportar PDF" icon="pi pi-file-pdf" severity="danger" @click="downloadPdf" :loading="downloadingPdf" :disabled="!rawJumpsData.length" />
      </div>
    </div>

    <!-- Componente de Selección de Período con Ranuras para Filtros Adicionales -->
    <div class="mb-6">
      <DateRangeSelector
        v-model="dateRange"
        @apply="handleDateRangeApply"
      >
        <template #extra>
          <div class="flex-1 min-w-[200px]">
            <label class="block text-xs font-medium text-slate-600 mb-1.5">
              <i class="pi pi-send mr-1.5"></i>Aeronave
            </label>
            <MultiSelect
              v-model="queryFilters.aeronave_ids"
              :options="aeronavesOptions"
              optionLabel="label"
              optionValue="id"
              placeholder="Todas las Aeronaves"
              class="w-full"
              display="chip"
              filter
              :loading="loadingAeronaves"
            />
          </div>
          <div class="flex-1 min-w-[200px]">
            <label class="block text-xs font-medium text-slate-600 mb-1.5">
              <i class="pi pi-filter mr-1.5"></i>Tipo de Origen
            </label>
            <Dropdown v-model="queryFilters.reason_type" :options="reasonTypes" optionLabel="label"
              optionValue="value" class="w-full" />
          </div>
        </template>
      </DateRangeSelector>
    </div>

    <!-- Barra de búsqueda rápida -->
    <div class="flex justify-between items-center mb-4 bg-white p-3 rounded-xl border border-slate-200">
      <IconField iconPosition="left" class="w-80">
        <InputIcon class="pi pi-search" />
        <InputText v-model="filters['global'].value" placeholder="Buscar en resultados..." class="w-full" />
      </IconField>
      <span class="text-xs text-slate-500 font-medium" v-if="rawJumpsData.length">
        Mostrando {{ rawJumpsData.length }} registro(s) en {{ Object.keys(groupedJumps).length }} aeronave(s)
      </span>
    </div>

    <!-- Carga -->
    <div v-if="isLoading || isFetching" class="text-center p-12 bg-white rounded-xl border border-slate-200">
      <i class="pi pi-spin pi-spinner text-4xl text-blue-600 mb-3"></i>
      <p class="text-slate-600 font-medium">Cargando historial de saltos de tacómetro...</p>
    </div>

    <!-- Sin Resultados -->
    <div v-else-if="!Object.keys(groupedJumps).length" class="text-center p-12 bg-white rounded-xl border border-slate-200">
      <i class="pi pi-inbox text-5xl text-slate-300 mb-3"></i>
      <p class="text-slate-600 font-medium">No se encontraron movimientos o saltos de tacómetro con los filtros seleccionados.</p>
    </div>

    <!-- Agrupación por Aeronave mediante Accordion -->
    <Accordion v-else :multiple="true" :activeIndex="Object.keys(groupedJumps).map((_, index) => index)" class="space-y-4">
      <AccordionTab v-for="(movements, aircraftReg) in groupedJumps" :key="aircraftReg">
        <template #header>
          <div class="flex items-center justify-between w-full pr-4">
            <div class="flex items-center gap-3">
              <i class="pi pi-send text-blue-600 font-bold"></i>
              <span class="font-bold text-lg text-slate-800">{{ aircraftReg }}</span>
              <Tag :value="`${movements.length} movimientos`" severity="info" />
            </div>
            <div class="text-sm font-mono text-slate-600">
              Último Tacómetro: <span class="font-bold text-slate-900">{{ movements[0]?.end_tachometer?.toFixed(2) || '0.00' }}</span>
            </div>
          </div>
        </template>

        <DataTable :value="movements" :filters="filters" :paginator="true" :rows="10" :rowsPerPageOptions="[5, 10, 25, 50]" responsiveLayout="scroll" stripedRows class="text-sm">
          <Column field="date" header="Fecha / Hora" sortable>
            <template #body="slotProps">
              <span class="font-medium text-slate-800">{{ formatDate(slotProps.data.date) }}</span>
              <span class="text-xs text-slate-500 ml-1">{{ slotProps.data.time?.slice(0, 5) }}</span>
            </template>
          </Column>
          <Column header="Salto (Inicio → Fin)">
            <template #body="slotProps">
              <span class="font-mono text-xs bg-slate-100 px-2 py-1 rounded text-slate-800">
                {{ slotProps.data.start_tachometer.toFixed(2) }} 
                <i class="pi pi-arrow-right mx-1 text-[10px] text-slate-400"></i> 
                {{ slotProps.data.end_tachometer.toFixed(2) }}
              </span>
            </template>
          </Column>
          <Column field="jump" header="Horas" sortable>
            <template #body="slotProps">
              <Tag :severity="slotProps.data.jump > 0 ? 'warning' : 'secondary'" 
                   :value="`+${slotProps.data.jump.toFixed(2)} hrs`" />
            </template>
          </Column>
          <Column field="reason" header="Origen / Motivo" sortable>
            <template #body="slotProps">
              <div class="flex items-center gap-2">
                <span :class="{'font-bold text-red-600': slotProps.data.reason.startsWith('Novedad'), 'text-slate-800': !slotProps.data.reason.startsWith('Novedad')}">
                  {{ slotProps.data.reason }}
                </span>
                <Tag v-if="slotProps.data.codigo_sap" :value="`SAP: ${slotProps.data.codigo_sap}`" severity="secondary" />
                <Tag v-if="slotProps.data.is_unexpected" value="Inesperado" severity="danger" />
              </div>
            </template>
          </Column>
          <Column header="Reportado Por">
            <template #body="slotProps">
              <div v-if="slotProps.data.reported_by">
                <span class="font-medium text-slate-800 block">{{ slotProps.data.reported_by }}</span>
                <span class="text-xs text-slate-500">({{ slotProps.data.reporter_role || 'Usuario' }})</span>
              </div>
              <span v-else class="text-slate-400 italic">N/A</span>
            </template>
          </Column>
          <Column field="details" header="Detalles">
            <template #body="slotProps">
              <div class="flex items-center gap-2">
                <span class="truncate max-w-[200px]" :title="slotProps.data.details">{{ slotProps.data.details || 'Sin observaciones' }}</span>
                <Button icon="pi pi-eye" text rounded severity="info" @click="openDetail(slotProps.data)" title="Ver detalle completo" />
              </div>
            </template>
          </Column>
        </DataTable>
      </AccordionTab>
    </Accordion>

    <!-- Modal de Detalles Ampliado -->
    <Dialog v-model:visible="detailDialog" modal header="Detalles del Movimiento de Tacómetro" :style="{ width: '45rem' }">
      <div v-if="selectedDetail" class="space-y-4">
        <!-- Encabezado con Aeronave y Salto -->
        <div class="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>
            <span class="text-xs font-semibold text-slate-500 uppercase block">Aeronave</span>
            <span class="text-xl font-bold text-slate-800">{{ selectedDetail.aeronave }}</span>
          </div>
          <div class="text-right">
            <span class="text-xs font-semibold text-slate-500 uppercase block">Transición Tacómetro</span>
            <span class="font-mono text-base font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-lg border border-blue-200 inline-block mt-1">
              {{ selectedDetail.start_tachometer.toFixed(2) }} 
              <i class="pi pi-arrow-right mx-1 text-xs text-blue-400"></i> 
              {{ selectedDetail.end_tachometer.toFixed(2) }} 
              <span class="text-xs text-blue-600 font-normal ml-1">(+{{ selectedDetail.jump.toFixed(2) }} hrs)</span>
            </span>
          </div>
        </div>
        
        <div class="grid grid-cols-2 gap-4">
          <div class="bg-white p-3 rounded-lg border border-slate-200">
            <span class="font-bold text-slate-600 block text-xs uppercase mb-1">Origen / Tipo</span>
            <Tag :severity="selectedDetail.reason.startsWith('Novedad') ? 'danger' : 'info'" :value="selectedDetail.reason" />
          </div>
          <div class="bg-white p-3 rounded-lg border border-slate-200">
            <span class="font-bold text-slate-600 block text-xs uppercase mb-1">Fecha y Hora</span>
            <span class="text-slate-800 font-medium">{{ formatDate(selectedDetail.date) }} {{ selectedDetail.time }}</span>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div class="bg-white p-3 rounded-lg border border-slate-200">
            <span class="font-bold text-slate-600 block text-xs uppercase mb-1">Reportado Por</span>
            <div v-if="selectedDetail.reported_by">
              <span class="text-slate-800 font-semibold block">{{ selectedDetail.reported_by }}</span>
              <span class="text-xs text-slate-500">Rol: {{ selectedDetail.reporter_role || 'Usuario' }}</span>
            </div>
            <span v-else class="text-slate-400 italic text-sm">No especificado</span>
          </div>
          <div class="bg-white p-3 rounded-lg border border-slate-200">
            <span class="font-bold text-slate-600 block text-xs uppercase mb-1">Código SAP</span>
            <span v-if="selectedDetail.codigo_sap" class="font-mono text-sm font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block">
              {{ selectedDetail.codigo_sap }}
            </span>
            <span v-else class="text-slate-400 italic text-sm">No asignado</span>
          </div>
        </div>

        <div>
          <span class="font-bold text-slate-600 block text-xs uppercase mb-1">Descripción / Notas</span>
          <div class="bg-slate-50 p-3 rounded-lg border border-slate-200 text-slate-800 text-sm whitespace-pre-wrap min-h-[60px]">
            {{ selectedDetail.details || 'Sin observaciones adicionales' }}
          </div>
        </div>
      </div>
      <template #footer>
        <Button label="Cerrar" icon="pi pi-times" @click="detailDialog = false" severity="secondary" outlined />
      </template>
    </Dialog>
  </div>
</template>
