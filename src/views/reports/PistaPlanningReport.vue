<template>
  <div class="pista-planning-report">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
      <div>
        <h2 class="text-2xl font-black text-slate-800 tracking-tight">Cumplimiento por Pistas</h2>
        <p class="text-sm text-slate-500 font-medium">Análisis de ejecución planificada vs real</p>
      </div>
    </div>

    <!-- Filters Section -->
    <div class="bg-white p-4 border border-slate-200 rounded-xl shadow-sm mb-6">
      <div class="flex flex-wrap items-end gap-4">
        <!-- Date Selector (Customized for one row) -->
        <div class="flex flex-col gap-1">
          <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Periodo y Fechas</label>
          <div class="flex items-center gap-2">
            <DateRangeSelector v-model="dateRange" @apply="loadReport" class="!p-0 !m-0 !shadow-none !bg-transparent !border-none compact-selector" />
          </div>
        </div>

        <!-- Pista Selector -->
        <div class="flex flex-col gap-1 flex-1 min-w-[200px] max-w-[400px]">
          <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Selección de Pistas</label>
          <MultiSelect
            v-model="filters.pista_ids"
            :options="pistasOptions"
            optionLabel="name"
            optionValue="id"
            placeholder="Todas las pistas"
            display="chip"
            filter
            class="w-full p-fluid !py-0.5"
            @change="loadReport"
          />
        </div>

        <!-- Refresh Button -->
        <Button
          icon="pi pi-refresh"
          @click="loadReport"
          :loading="loading"
          severity="primary"
          v-tooltip.top="'Actualizar Reporte'"
          class="!h-[42px] w-[42px] flex-shrink-0"
        />
      </div>
    </div>

    <!-- Summary Cards -->
    <div v-if="summary" class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <Card class="bg-blue-50 border-blue-100 shadow-none">
        <template #content>
          <div class="flex flex-col">
            <span class="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">Hectáreas Planificadas</span>
            <span class="text-3xl font-black text-blue-900">{{ formatHectares(summary.total_planned_hectares) }}</span>
          </div>
        </template>
      </Card>
      <Card class="bg-emerald-50 border-emerald-100 shadow-none">
        <template #content>
          <div class="flex flex-col">
            <span class="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">Hectáreas Ejecutadas</span>
            <span class="text-3xl font-black text-emerald-900">{{ formatHectares(summary.total_executed_hectares) }}</span>
          </div>
        </template>
      </Card>
      <Card :class="getComplianceBgClass(summary.overall_compliance_percentage) + ' shadow-none border'">
        <template #content>
          <div class="flex flex-col">
            <span class="text-xs font-bold uppercase tracking-wider mb-1" :class="getComplianceTextClass(summary.overall_compliance_percentage)">Cumplimiento Hectáreas</span>
            <span class="text-3xl font-black" :class="getComplianceTextClass(summary.overall_compliance_percentage)">{{ summary.overall_compliance_percentage }}%</span>
          </div>
        </template>
      </Card>
      <Card class="bg-rose-50 border-rose-100 shadow-none">
        <template #content>
          <div class="flex flex-col">
            <span class="text-xs font-bold text-rose-600 uppercase tracking-wider mb-1">Hectáreas Faltantes</span>
            <span class="text-3xl font-black text-rose-900">{{ formatHectares(summary.total_missing_hectares) }}</span>
          </div>
        </template>
      </Card>
    </div>

    <!-- Data Table -->
    <DataTable
      :value="reportData"
      :loading="loading"
      stripedRows
      responsiveLayout="scroll"
      v-model:expandedRows="expandedRows"
      class="p-datatable-sm shadow-sm border border-slate-200 rounded-xl overflow-hidden"
    >
      <Column expander style="width: 3rem" />
      <Column field="name" header="Pista" sortable class="font-bold text-slate-700" />
      <Column header="Schedules (E/P)" class="text-center">
        <template #body="{ data }">
          <div class="flex flex-col items-center">
            <div class="font-bold">
              <span class="text-slate-800">{{ data.executed_schedules }}</span>
              <span class="text-slate-400"> / {{ data.total_schedules }}</span>
            </div>
            <span class="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 rounded">{{ data.schedule_compliance_percentage }}%</span>
          </div>
        </template>
      </Column>
      <Column field="planned_hectares" header="Planificadas" sortable class="text-right">
        <template #body="{ data }">
          <span class="font-medium text-slate-600">{{ formatHectares(data.planned_hectares) }}</span>
        </template>
      </Column>
      <Column field="executed_hectares" header="Ejecutadas" sortable class="text-right">
        <template #body="{ data }">
          <span class="font-bold text-slate-800">{{ formatHectares(data.executed_hectares) }}</span>
        </template>
      </Column>
      <Column field="compliance_percentage" header="% Cumplimiento Hec." sortable class="text-center">
        <template #body="{ data }">
          <div 
            class="inline-block px-3 py-1 rounded-full text-sm font-black border"
            :class="getComplianceStyle(data.compliance_percentage)"
          >
            {{ data.compliance_percentage }}%
          </div>
        </template>
      </Column>
      <Column field="missing_hectares" header="Faltantes" sortable class="text-right">
        <template #body="{ data }">
          <span :class="data.missing_hectares > 0 ? 'text-rose-600 font-bold' : 'text-slate-400'">
            {{ formatHectares(data.missing_hectares) }}
          </span>
        </template>
      </Column>

      <template #expansion="{ data }">
        <div class="p-6 bg-slate-50/50">
          <div class="flex items-center gap-2 mb-4">
            <div class="w-1 h-4 bg-blue-500 rounded-full"></div>
            <h4 class="text-sm font-black text-slate-700 uppercase tracking-tight">Detalle de Planificación - {{ data.name }}</h4>
          </div>
          <DataTable :value="data.schedules" class="p-datatable-sm bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
            <Column field="scheduled_date" header="Fecha" class="text-xs font-medium" />
            <Column field="code" header="Código" class="text-xs font-bold text-blue-600" />
            <Column field="piloto.name" header="Piloto" class="text-xs" />
            <Column field="aeronave.registration" header="Aeronave" class="text-xs" />
            <Column field="planned_hectares" header="Plan. Hec." class="text-right text-xs" />
            <Column field="executed_hectares" header="Ejec. Hec." class="text-right text-xs font-bold" />
            <Column field="difference" header="Dif." class="text-right text-xs">
              <template #body="slotProps">
                <span :class="slotProps.data.difference > 0 ? 'text-rose-500 font-bold' : 'text-slate-300'">
                  {{ slotProps.data.difference }}
                </span>
              </template>
            </Column>
            <Column header="Estado" class="text-center">
              <template #body="slotProps">
                <div class="flex items-center gap-2 justify-center">
                  <i
                    v-tooltip="slotProps.data.has_prevuelo ? 'Prevuelo OK' : 'Sin Prevuelo Aprobado'"
                    :class="slotProps.data.has_prevuelo ? 'pi pi-check-circle text-emerald-500' : 'pi pi-times-circle text-rose-300'"
                    class="text-sm"
                  ></i>
                  <Tag
                    :value="slotProps.data.is_executed ? 'EJECUTADO' : 'PENDIENTE'"
                    :severity="slotProps.data.is_executed ? 'success' : 'warning'"
                    class="text-[9px] font-black"
                  />
                </div>
              </template>
            </Column>
          </DataTable>
        </div>
      </template>

      <template #empty>
        <div class="text-center py-20 bg-white">
          <i class="pi pi-filter-slash text-4xl text-slate-200 mb-3"></i>
          <p class="text-slate-400 font-medium">No se encontraron datos para el rango seleccionado.</p>
        </div>
      </template>
    </DataTable>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { reportsApi, type PistaPlanningItem } from '@/api/reports'
import { pistasApi } from '@/api/pistas'
import DateRangeSelector from '@/components/reports/DateRangeSelector.vue'
import MultiSelect from 'primevue/multiselect'
import Button from 'primevue/button'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import { format } from 'date-fns'

const loading = ref(false)
const reportData = ref<PistaPlanningItem[]>([])
const summary = ref<any>(null)
const expandedRows = ref([])
const pistasOptions = ref([])

const dateRange = ref({
  dateFrom: new Date(new Date().setDate(new Date().getDate() - 7)),
  dateTo: new Date(),
})

const filters = reactive({
  pista_ids: [] as number[]
})

async function loadPistas() {
  try {
    const res = await pistasApi.getActive()
    pistasOptions.value = res.data
  } catch (error) {
    console.error('Error loading pistas:', error)
  }
}

async function loadReport() {
  loading.value = true
  try {
    const params: any = {
      pista_ids: filters.pista_ids.length > 0 ? filters.pista_ids : undefined
    }

    if (dateRange.value.dateFrom) {
      params.date_from = format(dateRange.value.dateFrom, 'yyyy-MM-dd')
    }
    if (dateRange.value.dateTo) {
      params.date_to = format(dateRange.value.dateTo, 'yyyy-MM-dd')
    }

    const res = await reportsApi.getPistaPlanning(params)
    reportData.value = res.data.data.pistas
    summary.value = res.data.data.summary
  } catch (error) {
    console.error('Error loading report:', error)
  } finally {
    loading.value = false
  }
}

function formatHectares(val: number) {
  return new Intl.NumberFormat('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val)
}

function getComplianceStyle(percentage: number) {
  if (percentage >= 81) return 'bg-emerald-50 text-emerald-700 border-emerald-200'
  if (percentage >= 61) return 'bg-amber-50 text-amber-700 border-amber-200'
  return 'bg-rose-50 text-rose-700 border-rose-200'
}

function getComplianceBgClass(percentage: number) {
  if (percentage >= 81) return 'bg-emerald-50 border-emerald-100'
  if (percentage >= 61) return 'bg-amber-50 border-amber-100'
  return 'bg-rose-50 border-rose-100'
}

function getComplianceTextClass(percentage: number) {
  if (percentage >= 81) return 'text-emerald-700'
  if (percentage >= 61) return 'text-amber-700'
  return 'text-rose-700'
}

onMounted(() => {
  loadPistas()
  loadReport()
})
</script>

<style scoped>
.pista-planning-report {
  @apply space-y-4;
}

:deep(.compact-selector) {
  display: flex !important;
  flex-direction: row !important;
  align-items: center !important;
  gap: 1.5rem !important;
}

:deep(.compact-selector > div) {
  margin-bottom: 0 !important;
}

:deep(.compact-selector .flex-wrap.gap-1.5) {
  gap: 0.25rem !important;
}

:deep(.compact-selector .p-button.p-button-small) {
  padding: 0.25rem 0.5rem !important;
  font-size: 0.7rem !important;
}

:deep(.compact-selector .p-datepicker) {
  width: 140px !important;
}

:deep(.compact-selector .p-inputtext) {
  padding: 0.375rem 0.75rem !important;
  font-size: 0.875rem !important;
}

:deep(.compact-selector .flex.gap-2.mb-0.5) {
  display: none !important; /* Hide internal filter/clear buttons as we have our own refresh */
}
</style>
