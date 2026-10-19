<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900">Anomalías de consumo</h1>
        <p class="mt-1 text-sm text-slate-500">Promedio de referencia vs. consumo real</p>
      </div>
      <div class="flex gap-2">
        <Button label="Exportar PDF" icon="pi pi-file-pdf" outlined :disabled="!canExport" :loading="exportingPdf" @click="exportPdf" />
        <Button label="Excel" icon="pi pi-file-excel" outlined :disabled="!canExport" @click="exportExcel" />
      </div>
    </div>

    <form class="rounded-xl border border-slate-200 bg-white p-4" @submit.prevent="loadReport">
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <label class="filter-label">Desde<InputText v-model="filters.date_from" type="date" required class="w-full" /></label>
        <label class="filter-label">Hasta<InputText v-model="filters.date_to" type="date" required :min="filters.date_from" class="w-full" /></label>
        <label class="filter-label">Combustible<Select v-model="filters.fuel_type" :options="fuelOptions" optionLabel="label" optionValue="value" showClear placeholder="Todos" class="w-full" /></label>
        <label class="filter-label">Aeronave<Select v-model="filters.aeronave_id" :options="aircraftOptions" optionLabel="label" optionValue="value" filter showClear placeholder="Todas" :loading="optionsLoading" class="w-full" /></label>
        <label class="filter-label">Pista<Select v-model="filters.pista_id" :options="runwayOptions" optionLabel="label" optionValue="value" filter showClear placeholder="Todas" :loading="optionsLoading" class="w-full" /></label>
        <div class="flex items-end"><Button type="submit" label="Aplicar" icon="pi pi-filter" :loading="loading" :disabled="loading" class="w-full" /></div>
      </div>
      <div class="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-100 pt-4">
        <label class="flex items-center gap-3 text-sm font-medium text-slate-700">Tolerancia ±
          <InputNumber v-model="filters.tolerance_percent" inputId="fuel-tolerance" :min="0" :max="100" :maxFractionDigits="2" suffix=" %" class="w-28" :inputStyle="{ width: '100%' }" aria-label="Tolerancia porcentual" />
        </label>
        <label class="flex cursor-pointer items-center gap-2 text-sm text-slate-700"><Checkbox v-model="filters.only_anomalies" binary inputId="only-fuel-anomalies" />Solo anomalías en tabla y exportación</label>
        <span class="text-xs text-slate-500">Referencia configurable por tipo de aeronave en Configuración.</span>
      </div>
      <p v-if="pendingChanges" class="mt-3 text-xs font-medium text-amber-700">Hay filtros pendientes. Pulse Aplicar para actualizar el reporte.</p>
    </form>
    <Message v-if="optionsError" severity="warn" :closable="false">{{ optionsError }} <button type="button" class="ml-2 underline" @click="loadOptions">Reintentar</button></Message>
    <Message v-if="error" severity="error" :closable="false">{{ error }}</Message>
    <div v-if="loading" class="grid gap-4 md:grid-cols-3" role="status" aria-label="Cargando reporte"><Skeleton v-for="i in 3" :key="i" height="6rem" /></div>

    <template v-if="report && !loading">
      <div class="flex flex-wrap justify-between gap-2 text-xs text-slate-500">
        <span>{{ date(report.filters.date_from) }} – {{ date(report.filters.date_to) }} · Tolerancia aplicada: ±{{ number(report.filters.tolerance_percent) }} %</span>
        <span>Actualizado {{ new Date(report.generated_at).toLocaleString('es-EC') }}</span>
      </div>
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div class="stat"><span class="stat-icon bg-blue-50 text-blue-600"><i class="pi pi-file" /></span><div><strong>{{ report.summary.controls_count }}</strong><span>Controles analizados</span></div></div>
        <div class="stat"><span class="stat-icon bg-red-50 text-red-600"><i class="pi pi-exclamation-triangle" /></span><div><strong>{{ report.summary.anomalies_count }}</strong><span>Fuera de rango</span></div></div>
        <div class="stat"><span class="stat-icon bg-amber-50 text-amber-600"><i class="pi pi-info-circle" /></span><div><strong>{{ report.summary.balance_mismatch_count }}</strong><span>Con descuadre de balance</span></div></div>
        <div class="stat"><span class="stat-icon bg-slate-100 text-slate-500"><i class="pi pi-minus-circle" /></span><div><strong>{{ report.summary.not_evaluable_count }}</strong><span>No evaluables</span></div></div>
      </div>
      <div class="grid gap-4 lg:grid-cols-2">
        <section v-for="comparison in report.comparisons" :key="comparison.fuel_type" class="panel">
          <h2 class="mb-4 font-bold text-slate-800">{{ comparison.fuel_type === 'avgas' ? 'AVGas · Cessna' : 'JP1 · Thrush' }}</h2>
          <div class="mb-5 flex flex-wrap items-center gap-5">
            <div class="min-w-28 border-r border-slate-200 pr-5"><div class="metric-label">Referencia</div><strong class="text-xl text-slate-900">{{ number(comparison.reference_gph) }}</strong><span class="ml-1 text-xs">GLS/h</span></div>
            <div class="mr-auto"><div class="metric-label">Real</div><strong class="text-xl text-slate-900">{{ number(comparison.actual_gph) }}</strong><span class="ml-1 text-xs">GLS/h</span></div>
            <Tag :value="percent(comparison.deviation_percent)" :severity="anomalySeverity(comparison.status)" rounded />
          </div>
          <div class="space-y-3 text-xs text-slate-600">
            <div class="comparison-row"><span>Referencia</span><div class="bar-track"><div class="h-full rounded bg-blue-400" :style="{ width: comparisonWidth(comparison.reference_gph, comparison.reference_gph, comparison.actual_gph) }" /></div><span class="text-right">{{ number(comparison.reference_gph) }} GLS/h</span></div>
            <div class="comparison-row"><span>Real</span><div class="bar-track"><div class="h-full rounded" :class="barColor(comparison.status)" :style="{ width: comparisonWidth(comparison.actual_gph, comparison.reference_gph, comparison.actual_gph) }" /></div><span class="text-right">{{ number(comparison.actual_gph) }} GLS/h</span></div>
          </div>
          <p class="mt-4 text-xs text-slate-500">{{ comparison.evaluated_count }} de {{ comparison.controls_count }} controles evaluables · Promedio real ponderado por horas.</p>
        </section>
      </div>
      <p class="text-xs text-slate-500">Real = galones consumidos registrados / horas de tacómetro. El resumen incluye todos los controles de los filtros, incluso al mostrar solo anomalías.</p>
      <div class="grid items-start gap-4 2xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <section class="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div class="flex flex-wrap items-center justify-between gap-2 p-4"><h2 class="font-bold text-slate-900">Detalle por control</h2><span class="text-xs text-slate-500">{{ report.controls.length }} resultados · Seleccione un control</span></div>
          <DataTable v-model:selection="selected" :value="report.controls" dataKey="id" selectionMode="single" paginator :rows="10" :rowsPerPageOptions="[10, 25, 50]" sortField="report_date" :sortOrder="-1" stripedRows scrollable tableStyle="min-width: 860px" :pt="{ bodyRow: { tabindex: 0 } }">
            <template #empty><div class="p-8 text-center text-slate-500"><i class="pi pi-search mb-3 text-2xl" /><p>No hay controles que coincidan con los filtros.</p><p v-if="report.filters.only_anomalies" class="mt-1 text-xs">Desactive Solo anomalías para revisar resultados normales y no evaluables.</p></div></template>
            <Column field="report_number" header="Control / Fecha" sortable><template #body="{ data }"><button type="button" class="text-left font-semibold text-blue-700 hover:underline" @click="selected = data">{{ data.report_number }}</button><div class="mt-1 text-xs text-slate-500">{{ date(data.report_date) }}</div></template></Column>
            <Column field="registration" header="Aeronave" sortable><template #body="{ data }"><span class="font-medium">{{ data.registration }}</span><div class="mt-1 text-xs text-slate-500">{{ data.pista_name }}</div></template></Column>
            <Column field="fuel_type" header="Tipo" sortable><template #body="{ data }">{{ data.fuel_type === 'avgas' ? 'AVGas' : 'JP1' }}</template></Column>
            <Column field="reference_gph" header="Ref. GLS/h" sortable><template #body="{ data }">{{ number(data.reference_gph) }}</template></Column>
            <Column field="actual_gph" header="Real GLS/h" sortable><template #body="{ data }"><strong>{{ number(data.actual_gph) }}</strong></template></Column>
            <Column field="deviation_percent" header="Desviación" sortable><template #body="{ data }"><span :class="statusColor(data.status)" class="font-semibold">{{ percent(data.deviation_percent) }}</span></template></Column>
            <Column field="status" header="Resultado" sortable><template #body="{ data }"><Tag :value="anomalyLabels[data.status as FuelAnomalyStatus]" :severity="anomalySeverity(data.status)" rounded /></template></Column>
          </DataTable>
          <div class="border-t border-slate-100 p-4 text-xs text-slate-500">Alto y bajo: fuera de ±{{ number(report.filters.tolerance_percent) }} %. Los valores en el límite son normales.</div>
        </section>
        <aside v-if="selected" class="panel 2xl:sticky 2xl:top-4" aria-live="polite">
          <div class="mb-4 border-b border-slate-100 pb-3"><h2 class="text-xl font-bold text-slate-900">{{ selected.report_number }}</h2><p class="mt-1 text-sm text-slate-500">{{ selected.registration }} · {{ selected.fuel_type === 'avgas' ? 'AVGas' : 'JP1' }} · {{ date(selected.report_date) }}</p><Tag class="mt-2" :value="anomalyLabels[selected.status]" :severity="anomalySeverity(selected.status)" /></div>
          <dl class="detail-values">
            <div><dt>Horas TAC</dt><dd>{{ number(selected.hours) }} h</dd></div>
            <div><dt>Esperado</dt><dd>{{ number(selected.expected_gallons) }} GLS</dd></div>
            <div><dt>Real registrado</dt><dd>{{ number(selected.actual_gallons) }} GLS</dd></div>
            <div><dt>Diferencia</dt><dd :class="statusColor(selected.status)">{{ signed(selected.difference_gallons) }} GLS</dd></div>
            <div><dt>Pista</dt><dd>{{ selected.pista_name }}</dd></div>
            <div><dt>Piloto</dt><dd>{{ selected.pilot_name }}</dd></div>
            <div><dt>Mecánico</dt><dd>{{ selected.mechanic_name }}</dd></div>
          </dl>
          <Message v-for="issue in selected.issues" :key="issue" severity="warn" :closable="false" class="mt-3">{{ issue }}</Message>
          <h3 class="mb-3 mt-5 text-sm font-bold text-slate-900">Justificaciones registradas</h3>
          <div v-if="!selected.entries.length" class="text-sm text-slate-500">Sin mediciones registradas.</div>
          <div class="max-h-[32rem] space-y-4 overflow-y-auto pr-1">
            <section v-for="entry in selected.entries" :key="entry.row_number" class="rounded-lg border border-slate-200 p-3">
              <h4 class="text-xs font-semibold text-slate-700">Registro {{ entry.row_number }} · {{ entry.departure_time }}–{{ entry.arrival_time }}</h4>
              <p class="mt-1 text-xs text-slate-500">Consumo {{ number(entry.consumed_gallons) }} GLS · Espera {{ entry.load_wait_minutes }} min</p>
              <div v-if="entry.has_balance_mismatch" class="mt-2 rounded-lg bg-red-50 p-3 text-xs text-red-800"><strong>Descuadre de balance: {{ signed(entry.balance_difference_gallons) }} GLS</strong><p class="mt-1 whitespace-pre-wrap break-words">{{ entry.balance_mismatch_reason || 'Sin justificación registrada' }}</p><p v-if="entry.balance_mismatch_by" class="mt-2 text-red-700">{{ entry.balance_mismatch_by }}<span v-if="entry.balance_mismatch_at"> · {{ new Date(entry.balance_mismatch_at).toLocaleString('es-EC') }}</span></p></div>
              <p v-else class="mt-2 text-xs text-slate-500">Sin descuadre de balance.</p>
              <div v-if="entry.load_wait_minutes > 8 || entry.load_wait_reason" class="mt-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800"><strong>Espera: {{ entry.load_wait_minutes }} min</strong><p class="mt-1 whitespace-pre-wrap break-words">{{ entry.load_wait_reason || 'Sin justificación registrada' }}</p></div>
              <p v-if="entry.observations" class="mt-2 whitespace-pre-wrap break-words text-xs text-slate-600"><strong>Observaciones:</strong> {{ entry.observations }}</p>
            </section>
          </div>
          <p class="my-4 text-xs leading-relaxed text-slate-500">Las justificaciones aportan contexto; la desviación se mantiene visible.</p>
          <Button label="Ver control completo" icon="pi pi-external-link" outlined class="w-full" @click="router.push({ name: 'fuel-controls-detail', params: { id: selected.id } })" />
        </aside>
      </div>
      <p class="text-xs leading-relaxed text-slate-500">Desviación = (real − referencia) / referencia × 100. Referencias vigentes al consultar; no son promedios históricos. Sin horas, mediciones o referencia válida: no evaluable. La espera se muestra como contexto y no se suma ni descuenta del consumo registrado.</p>
    </template>
    <div v-else-if="!loading && !error" class="panel text-center text-slate-500">Seleccione los filtros y pulse Aplicar.</div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { format } from 'date-fns'
import { useToast } from 'primevue/usetoast'
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import InputNumber from 'primevue/inputnumber'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Select from 'primevue/select'
import Skeleton from 'primevue/skeleton'
import Tag from 'primevue/tag'
import { fuelAnomaliesApi, type FuelAnomalyControl, type FuelAnomalyFilters, type FuelAnomalyReport, type FuelAnomalyStatus } from '@/api/fuelAnomalies'
import { aircraftApi } from '@/api/aircraft'
import { pistasApi } from '@/api/pistas'
import { anomalyLabels, anomalySeverity, anomalyWorkbookRows, comparisonWidth } from '@/utils/fuelAnomalies'

const router = useRouter()
const toast = useToast()
const today = new Date()
const filters = reactive({
  date_from: format(new Date(today.getFullYear(), today.getMonth(), 1), 'yyyy-MM-dd'),
  date_to: format(today, 'yyyy-MM-dd'),
  fuel_type: null as 'avgas' | 'jp1' | null,
  aeronave_id: null as number | null,
  pista_id: null as number | null,
  tolerance_percent: 10 as number | null,
  only_anomalies: false,
})
const fuelOptions = [{ label: 'AVGas', value: 'avgas' }, { label: 'JP1', value: 'jp1' }]
const loading = ref(false)
const exportingPdf = ref(false)
const optionsLoading = ref(false)
const optionsError = ref('')
const error = ref('')
const report = ref<FuelAnomalyReport>()
const selected = ref<FuelAnomalyControl | null>(null)
const appliedFilters = ref<FuelAnomalyFilters>()
const aircraftOptions = ref<{ value: number; label: string }[]>([])
const runwayOptions = ref<{ value: number; label: string }[]>([])
const requestFilters = (): FuelAnomalyFilters => ({
  date_from: filters.date_from, date_to: filters.date_to,
  fuel_type: filters.fuel_type || undefined, aeronave_id: filters.aeronave_id || undefined,
  pista_id: filters.pista_id || undefined, tolerance_percent: filters.tolerance_percent ?? 10,
  only_anomalies: filters.only_anomalies,
})
const pendingChanges = computed(() => !!appliedFilters.value && JSON.stringify(requestFilters()) !== JSON.stringify(appliedFilters.value))
const canExport = computed(() => !!report.value?.controls.length && !loading.value && !pendingChanges.value && !error.value && !exportingPdf.value)
const number = (value: number | null) => value === null ? '—' : value.toLocaleString('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const signed = (value: number | null) => value === null ? '—' : (value > 0 ? '+' : '') + number(value)
const percent = (value: number | null) => value === null ? 'No evaluable' : signed(value) + ' %'
const date = (value: string) => value.split('-').reverse().join('/')
const statusColor = (status: FuelAnomalyStatus) => ({ high: 'text-red-700', low: 'text-amber-700', normal: 'text-green-700', not_evaluable: 'text-slate-500' })[status]
const barColor = (status: FuelAnomalyStatus) => ({ high: 'bg-orange-500', low: 'bg-amber-500', normal: 'bg-emerald-500', not_evaluable: 'bg-slate-300' })[status]

async function loadOptions() {
  optionsLoading.value = true
  optionsError.value = ''
  const results = await Promise.allSettled([aircraftApi.getAll(), pistasApi.getAll()])
  const aircraft = results[0]
  const runways = results[1]
  if (aircraft.status === 'fulfilled') aircraftOptions.value = aircraft.value.data.map(item => ({ value: item.id, label: `${item.registration} · ${item.name || item.model}` }))
  if (runways.status === 'fulfilled') runwayOptions.value = runways.value.data.map(item => ({ value: item.id, label: item.name }))
  if (results.some(result => result.status === 'rejected')) optionsError.value = 'No se pudieron cargar todas las opciones de aeronaves o pistas.'
  optionsLoading.value = false
}
async function loadReport() {
  if (loading.value) return
  error.value = ''
  if (!filters.date_from || !filters.date_to || filters.date_to < filters.date_from) { error.value = 'Revise el rango de fechas.'; return }
  if (filters.tolerance_percent === null || filters.tolerance_percent < 0 || filters.tolerance_percent > 100) { error.value = 'Ingrese una tolerancia entre 0 y 100 %.'; return }
  loading.value = true
  const params = requestFilters()
  try {
    const response = await fuelAnomaliesApi.get(params)
    report.value = response.data.data
    appliedFilters.value = params
    selected.value = report.value.controls.find(item => item.id === selected.value?.id) ?? report.value.controls[0] ?? null
  } catch (failure: any) {
    error.value = Object.values(failure?.response?.data?.errors || {}).flat().join(' ') || 'No se pudo cargar el reporte. Intente nuevamente.'
  } finally { loading.value = false }
}
async function exportExcel() {
  if (!canExport.value || !report.value) return
  // Capture the applied report before loading the export library.
  const snapshot = report.value
  try {
    const { utils, writeFile } = await import('xlsx')
    const rows = anomalyWorkbookRows(snapshot)
    const workbook = utils.book_new()
    for (const [name, data] of [['RESUMEN', rows.summary], ['POR COMBUSTIBLE', rows.comparisons], ['CONTROLES', rows.controls], ['JUSTIFICACIONES', rows.entries]] as const) {
      const sheet = utils.json_to_sheet(data as Record<string, unknown>[])
      sheet['!cols'] = Object.keys(data[0] || {}).map(() => ({ wch: 24 }))
      utils.book_append_sheet(workbook, sheet, name)
    }
    writeFile(workbook, `anomalias_consumo_${snapshot.filters.date_from}_${snapshot.filters.date_to}.xlsx`)
  } catch { toast.add({ severity: 'error', summary: 'Exportación', detail: 'No se pudo generar el Excel.', life: 5000 }) }
}
async function exportPdf() {
  if (!canExport.value || !appliedFilters.value) return
  exportingPdf.value = true
  const params = { ...appliedFilters.value }
  try {
    const response = await fuelAnomaliesApi.pdf(params)
    const url = URL.createObjectURL(response.data)
    const link = document.createElement('a')
    link.href = url
    link.download = `anomalias_consumo_${params.date_from}_${params.date_to}.pdf`
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch { toast.add({ severity: 'error', summary: 'Exportación', detail: 'No se pudo generar el PDF. Intente nuevamente.', life: 5000 }) }
  finally { exportingPdf.value = false }
}
onMounted(() => { void loadOptions(); void loadReport() })
</script>

<style scoped>
.filter-label { display: flex; flex-direction: column; gap: .5rem; font-size: .8rem; font-weight: 600; color: #475569; }
.panel { border: 1px solid #e2e8f0; border-radius: .75rem; background: white; padding: 1.1rem; }
.stat { display: flex; align-items: center; gap: 1rem; padding: 1.25rem; border: 1px solid #e2e8f0; border-radius: .75rem; background: white; }
.stat strong { display: block; font-size: 1.8rem; line-height: 1.2; color: #0f172a; }
.stat div > span { display: block; margin-top: .25rem; font-size: .8rem; color: #64748b; }
.stat-icon { display: grid; place-items: center; height: 3rem; width: 3rem; flex-shrink: 0; border-radius: 100%; font-size: 1.3rem; }
.metric-label { margin-bottom: .3rem; font-size: .8rem; color: #64748b; }
.comparison-row { display: grid; grid-template-columns: 4.5rem minmax(3rem, 1fr) 6rem; align-items: center; gap: .65rem; }
.bar-track { overflow: hidden; height: .65rem; border-radius: .25rem; background: #e2e8f0; }
.detail-values > div { display: flex; justify-content: space-between; gap: 1rem; border-bottom: 1px solid #f1f5f9; padding: .4rem 0; font-size: .8rem; }
.detail-values dt { color: #64748b; flex-shrink: 0; }
.detail-values dd { text-align: right; overflow-wrap: anywhere; font-weight: 600; }
</style>
