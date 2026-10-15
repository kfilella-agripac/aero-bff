<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-slate-800">Gestión de Aeronaves</h1>
        <p class="text-slate-600 mt-1">Administrar aeronaves y documentos</p>
      </div>
      <Button
        label="Agregar Aeronave"
        icon="pi pi-plus"
        @click="openCreateDialog"
        class="bg-blue-600 hover:bg-blue-700 border-blue-600"
      />
    </div>

    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <DataTable
        :value="aircraft"
        :loading="aircraftQuery.isLoading.value"
        :rows="10"
        :paginator="true"
        stripedRows
        class="text-sm"
      >
        <Column field="name" header="Nombre" sortable />
        <Column field="registration" header="Matrícula" sortable />
        <Column field="aircraft_type" header="Tipo" sortable>
          <template #body="{ data }">
            <Tag :value="data.aircraft_type" />
          </template>
        </Column>
        <Column field="model" header="Modelo" sortable />
        <Column field="registration_status" header="Estado">
          <template #body="{ data }">
            <Tag :value="data.registration_status || 'desconocido'" :severity="getStatusSeverity(data)" />
          </template>
        </Column>
        <Column header="Acumulados">
          <template #body="{ data }">
            <Tag
              :value="data.acumulados_inicializados_at ? 'Inicializados' : 'Pendientes'"
              :severity="data.acumulados_inicializados_at ? 'success' : 'warn'"
            />
          </template>
        </Column>
        <Column header="Acciones">
          <template #body="{ data }">
            <div class="flex gap-2">
              <Button
                icon="pi pi-chart-bar"
                text
                rounded
                severity="info"
                @click="openAccumulatorsDialog(data)"
                v-tooltip.top="'Acumulados operativos'"
              />
              <Button
                icon="pi pi-folder"
                text
                rounded
                severity="secondary"
                @click="openDocumentsDialog(data)"
                v-tooltip.top="'Documentos'"
                :disabled="!!data.deleted_at"
              />
              <Button
                icon="pi pi-pencil"
                text
                rounded
                severity="secondary"
                @click="openEditDialog(data)"
                v-tooltip.top="'Editar'"
              />
              <Button
                v-if="!data.deleted_at"
                icon="pi pi-trash"
                text
                rounded
                severity="danger"
                @click="confirmDeleteAircraft(data)"
                v-tooltip.top="'Desactivar'"
              />
              <Button
                v-else
                icon="pi pi-refresh"
                text
                rounded
                severity="info"
                @click="restoreAircraft(data)"
                v-tooltip.top="'Reactivar'"
              />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <!-- Create/Edit Dialog -->
    <Dialog
      v-model:visible="showDialog"
      modal
      :header="editingAircraft ? 'Editar Aeronave' : 'Agregar Nueva Aeronave'"
      :style="{ width: '760px' }"
    >
      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">Nombre *</label>
            <InputText v-model="formData.name" :invalid="!!errors.name" class="w-full" placeholder="Nombre de la aeronave" />
            <small v-if="errors.name" class="text-red-500 block mt-1">{{ errors.name }}</small>
          </div>
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">Modelo *</label>
            <InputText v-model="formData.model" :invalid="!!errors.model" class="w-full" placeholder="ej., Cessna 206" />
            <small v-if="errors.model" class="text-red-500 block mt-1">{{ errors.model }}</small>
          </div>
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">Tipo de Aeronave *</label>
            <Dropdown v-model="formData.aircraft_type" :invalid="!!errors.aircraft_type" :options="aircraftTypes" optionLabel="label" optionValue="value" placeholder="Seleccionar tipo" class="w-full" />
            <small v-if="errors.aircraft_type" class="text-red-500 block mt-1">{{ errors.aircraft_type }}</small>
          </div>
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">Matrícula *</label>
            <InputText v-model="formData.registration" :invalid="!!errors.registration" class="w-full" placeholder="ej., HC-ABC" />
            <small v-if="errors.registration" class="text-red-500 block mt-1">{{ errors.registration }}</small>
          </div>
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">Estado de Matrícula</label>
            <Dropdown v-model="formData.registration_status" :options="registrationStatuses" optionLabel="label" optionValue="value" class="w-full" />
          </div>
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">Tacómetro *</label>
            <InputText v-model="formData.tacometro" type="number" :invalid="!!errors.tacometro" class="w-full" placeholder="Horas de vuelo" />
            <small v-if="errors.tacometro" class="text-red-500 block mt-1">{{ errors.tacometro }}</small>
          </div>
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">Capacidad Combustible (gal) *</label>
            <InputText v-model="formData.fuel_cap" type="number" :invalid="!!errors.fuel_cap" class="w-full" placeholder="Galones" />
            <small v-if="errors.fuel_cap" class="text-red-500 block mt-1">{{ errors.fuel_cap }}</small>
          </div>
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">Capacidad Agua (L) *</label>
            <InputText v-model="formData.water_cap" type="number" :invalid="!!errors.water_cap" class="w-full" placeholder="Litros" />
            <small v-if="errors.water_cap" class="text-red-500 block mt-1">{{ errors.water_cap }}</small>
          </div>
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">Capacidad Mezcla (L) *</label>
            <InputText v-model="formData.mixture_cap" type="number" :invalid="!!errors.mixture_cap" class="w-full" placeholder="Litros" />
            <small v-if="errors.mixture_cap" class="text-red-500 block mt-1">{{ errors.mixture_cap }}</small>
          </div>
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">Vencimiento de Matrícula</label>
            <Calendar v-model="formData.registration_expiry_date" dateFormat="yy-mm-dd" showIcon class="w-full" />
          </div>
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2">Vencimiento de Seguro</label>
            <Calendar v-model="formData.insurance_expiry_date" dateFormat="yy-mm-dd" showIcon class="w-full" />
          </div>
        </div>

        <div class="border-t border-slate-200 pt-4">
          <div class="flex items-center justify-between mb-3">
            <div>
              <h3 class="font-bold text-slate-800">Acumulados operativos</h3>
              <p class="text-xs text-slate-500">Carga el cierre oficial anterior a la fecha de corte.</p>
            </div>
            <Tag v-if="accumulatorsLocked" value="Gestionados por reportes" severity="info" />
          </div>
          <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div v-for="field in accumulatorFields" :key="field.key">
              <label class="block text-sm font-semibold text-slate-700 mb-2">{{ field.label }} *</label>
              <InputText
                v-model="formData[field.key]"
                type="number"
                min="0"
                :step="field.integer ? '1' : '0.01'"
                :disabled="accumulatorsLocked"
                :invalid="!!errors[field.key]"
                class="w-full"
                @update:model-value="handleAccumulatorInput(field.key)"
              />
              <small v-if="field.key === 'motor_hora'" class="text-slate-400 block mt-1">
                <span v-if="isCalculatingCycle">Calculando desde la configuración central...</span>
                <span v-else>Se calcula al cambiar arranques o vuelos, pero puedes editarlo.</span>
              </small>
              <small v-if="field.key === 'motor_hora' && cycleCalculationError" class="text-red-500 block mt-1">
                {{ cycleCalculationError }}
              </small>
              <small v-if="errors[field.key]" class="text-red-500 block mt-1">{{ errors[field.key] }}</small>
            </div>
            <div>
              <label class="block text-sm font-semibold text-slate-700 mb-2">Fecha de corte *</label>
              <Calendar
                v-model="formData.acumulados_fecha_corte"
                dateFormat="yy-mm-dd"
                showIcon
                appendTo="body"
                :disabled="accumulatorsLocked"
                :invalid="!!errors.acumulados_fecha_corte"
                class="w-full"
              />
              <small v-if="errors.acumulados_fecha_corte" class="text-red-500 block mt-1">{{ errors.acumulados_fecha_corte }}</small>
            </div>
          </div>
        </div>
      </form>
      <template #footer>
        <div class="flex justify-end gap-3">
          <Button label="Cancelar" severity="secondary" outlined @click="closeDialog" :disabled="isSubmitting" />
          <Button :label="editingAircraft ? 'Guardar Cambios' : 'Crear Aeronave'" icon="pi pi-check" @click="handleSubmit" :loading="isSubmitting" />
        </div>
      </template>
    </Dialog>

    <Dialog v-model:visible="showAccumulatorsDialog" modal header="Acumulados operativos" :style="{ width: '560px' }">
      <div v-if="selectedAircraftForAccumulators" class="space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <p class="font-bold text-slate-800">{{ selectedAircraftForAccumulators.name }}</p>
            <p class="text-sm text-slate-500">{{ selectedAircraftForAccumulators.registration }}</p>
          </div>
          <Tag
            :value="selectedAircraftForAccumulators.acumulados_inicializados_at ? 'Inicializados' : 'Pendientes'"
            :severity="selectedAircraftForAccumulators.acumulados_inicializados_at ? 'success' : 'warn'"
          />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div v-for="item in accumulatorSummary(selectedAircraftForAccumulators)" :key="item.label" class="rounded-lg bg-slate-50 p-3">
            <p class="text-xs font-semibold uppercase text-slate-500">{{ item.label }}</p>
            <p class="text-lg font-bold text-slate-800">{{ item.value }}</p>
          </div>
        </div>
        <p class="text-sm text-slate-500">
          Fecha de corte: {{ formatCutoffDate(selectedAircraftForAccumulators.acumulados_fecha_corte) }}
        </p>
      </div>
      <template #footer><Button label="Cerrar" @click="showAccumulatorsDialog = false" /></template>
    </Dialog>

    <!-- Delete Confirmation -->
    <Dialog v-model:visible="showDeleteDialog" modal header="Desactivar Aeronave" :style="{ width: '400px' }">
      <div class="flex items-center gap-3 py-2">
        <i class="pi pi-exclamation-triangle text-orange-500 text-2xl"></i>
        <p>¿Está seguro que desea desactivar a <strong>{{ deletingAircraft?.name }}</strong>?</p>
      </div>
      <template #footer>
        <div class="flex justify-end gap-3">
          <Button label="Cancelar" severity="secondary" outlined @click="showDeleteDialog = false" />
          <Button label="Desactivar" severity="danger" icon="pi pi-trash" @click="deleteAircraft" :loading="isDeleting" />
        </div>
      </template>
    </Dialog>

    <!-- Documents Dialog -->
    <Dialog v-model:visible="showDocumentsDialog" modal :header="`Documentos - ${selectedAircraftForDocuments?.name}`" :style="{ width: '600px' }">
      <div v-if="selectedAircraftForDocuments" class="space-y-4">
        <div class="flex justify-between items-center">
          <p class="text-sm text-slate-600">Upload documents such as registration, insurance, maintenance records, etc.</p>
        </div>
        <DocumentUploader
          documentable-type="aeronave"
          :documentable-id="selectedAircraftForDocuments.id"
          document-type=""
          :document-type-options="aircraftDocumentTypeOptions"
          require-document-type
          :initial-documents="aircraftDocuments"
          @documents-updated="onAircraftDocumentsUpdated"
        />
      </div>
      <template #footer>
        <Button label="Cerrar" @click="showDocumentsDialog = false" />
      </template>
    </Dialog>

    <Toast />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { aircraftApi } from '@/api/aircraft'
import { settingsApi } from '@/api/settings'
import { documentsApi, type Document } from '@/api/documents'
import { useToast } from 'primevue/usetoast'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Calendar from 'primevue/calendar'
import Dropdown from 'primevue/dropdown'
import Toast from 'primevue/toast'
import DocumentUploader from '@/components/documents/DocumentUploader.vue'
import type { Aircraft } from '@/types/aircraft'

const toast = useToast()
const queryClient = useQueryClient()

const showDialog = ref(false)
const showDeleteDialog = ref(false)
const showDocumentsDialog = ref(false)
const showAccumulatorsDialog = ref(false)
const editingAircraft = ref<Aircraft | null>(null)
const deletingAircraft = ref<Aircraft | null>(null)
const selectedAircraftForDocuments = ref<Aircraft | null>(null)
const selectedAircraftForAccumulators = ref<Aircraft | null>(null)
const aircraftDocuments = ref<Document[]>([])
const isSubmitting = ref(false)
const isDeleting = ref(false)
const isCalculatingCycle = ref(false)
const cycleCalculationError = ref('')
let cycleCalculationTimer: ReturnType<typeof setTimeout> | undefined
let cycleCalculationSequence = 0
let manualCycleRevision = 0

const formData = ref({
  name: '',
  model: '',
  aircraft_type: '',
  registration: '',
  registration_status: 'active',
  tacometro: '',
  motor_hora: '',
  horas_vuelo: '',
  arranques: '',
  vuelos: '',
  fuselaje: '',
  helice: '',
  acumulados_fecha_corte: null as Date | null,
  fuel_cap: '',
  water_cap: '',
  mixture_cap: '',
  registration_expiry_date: null as Date | null,
  insurance_expiry_date: null as Date | null,
})

const errors = ref<Record<string, string>>({})

type AccumulatorFormKey = 'motor_hora' | 'horas_vuelo' | 'arranques' | 'vuelos' | 'fuselaje' | 'helice'
const accumulatorFields: Array<{ key: AccumulatorFormKey; label: string; integer: boolean }> = [
  { key: 'horas_vuelo', label: 'Horas de Vuelo', integer: false },
  { key: 'arranques', label: 'Arranques', integer: true },
  { key: 'vuelos', label: 'Número de Vuelos', integer: true },
  { key: 'fuselaje', label: 'Fuselaje', integer: false },
  { key: 'helice', label: 'Hélice', integer: false },
  { key: 'motor_hora', label: 'Ciclo (Ct\'Disk)', integer: true },
]

const accumulatorsLocked = computed(() => (editingAircraft.value?.operational_reports_count ?? 0) > 0)

const aircraftTypes = [
  { label: 'Cessna', value: 'cessna' },
  { label: 'Thrush', value: 'thrush' },
]

const registrationStatuses = [
  { label: 'Activa', value: 'active' },
  { label: 'Pendiente', value: 'pending' },
  { label: 'Expirada', value: 'expired' },
  { label: 'Suspendida', value: 'suspended' },
]

const aircraftDocumentTypeOptions = [
  { label: 'Matrícula', value: 'registration' },
  { label: 'Seguro', value: 'insurance' },
  { label: 'Aeronavegabilidad', value: 'airworthiness' },
  { label: 'Mantenimiento', value: 'maintenance' },
  { label: 'Inspección', value: 'inspection' },
  { label: 'Otro', value: 'other' },
]

const aircraftQuery = useQuery({
  queryKey: ['aircraft'],
  queryFn: async () => {
    const response = await aircraftApi.getAll()
    return response.data
  },
  staleTime: 0,
  gcTime: 0,
})

const aircraft = computed(() => aircraftQuery.data.value || [])

function getStatusSeverity(aircraft: Aircraft) {
  if (aircraft.registration_status === 'expired' || aircraft.registration_status === 'suspended') return 'danger'
  if (aircraft.registration_status === 'pending') return 'warn'
  if (aircraft.deleted_at) return 'danger'
  return 'success'
}

function openCreateDialog() {
  cancelCycleCalculation()
  editingAircraft.value = null
  formData.value = {
    name: '', model: '', aircraft_type: '', registration: '',
    registration_status: 'active', tacometro: '', fuel_cap: '', water_cap: '', mixture_cap: '',
    motor_hora: '', horas_vuelo: '', arranques: '', vuelos: '', fuselaje: '', helice: '',
    acumulados_fecha_corte: null,
    registration_expiry_date: null, insurance_expiry_date: null,
  }
  errors.value = {}
  showDialog.value = true
}

function openEditDialog(aircraft: Aircraft) {
  cancelCycleCalculation()
  editingAircraft.value = aircraft
  formData.value = {
    name: aircraft.name,
    model: aircraft.model || '',
    aircraft_type: aircraft.aircraft_type,
    registration: aircraft.registration,
    registration_status: aircraft.registration_status || 'active',
    tacometro: aircraft.tacometro?.toString() || '',
    motor_hora: aircraft.motor_hora?.toString() ?? '',
    horas_vuelo: aircraft.horas_vuelo?.toString() ?? '',
    arranques: aircraft.arranques?.toString() ?? '',
    vuelos: aircraft.vuelos?.toString() ?? '',
    fuselaje: aircraft.fuselaje?.toString() ?? '',
    helice: aircraft.helice?.toString() ?? '',
    acumulados_fecha_corte: parseDateOnly(aircraft.acumulados_fecha_corte),
    fuel_cap: aircraft.fuel_cap?.toString() || '',
    water_cap: aircraft.water_cap?.toString() || '',
    mixture_cap: aircraft.mixture_cap?.toString() || '',
    registration_expiry_date: aircraft.registration_expiry_date ? new Date(aircraft.registration_expiry_date) : null,
    insurance_expiry_date: aircraft.insurance_expiry_date ? new Date(aircraft.insurance_expiry_date) : null,
  }
  errors.value = {}
  showDialog.value = true
}

function closeDialog() {
  cancelCycleCalculation()
  showDialog.value = false
  editingAircraft.value = null
}

function handleAccumulatorInput(key: AccumulatorFormKey) {
  if (key === 'motor_hora') {
    manualCycleRevision += 1
    return
  }
  if (key !== 'arranques' && key !== 'vuelos') return

  cycleCalculationSequence += 1
  const sequence = cycleCalculationSequence
  if (cycleCalculationTimer) clearTimeout(cycleCalculationTimer)
  isCalculatingCycle.value = false
  cycleCalculationError.value = ''

  nextTick(() => {
    if (formData.value.arranques === '' || formData.value.vuelos === '') return
    const starts = Number(formData.value.arranques)
    const flights = Number(formData.value.vuelos)
    if (!Number.isInteger(starts) || starts < 0 || !Number.isInteger(flights) || flights < 0) return

    const manualRevision = manualCycleRevision
    cycleCalculationTimer = setTimeout(async () => {
      isCalculatingCycle.value = true
      try {
        const response = await settingsApi.calculateCycle(starts, flights)
        const inputsAreCurrent = Number(formData.value.arranques) === starts
          && Number(formData.value.vuelos) === flights
        if (sequence === cycleCalculationSequence
          && manualRevision === manualCycleRevision
          && inputsAreCurrent) {
          formData.value.motor_hora = response.data.data.cycle.toString()
        }
      } catch {
        if (sequence === cycleCalculationSequence) {
          cycleCalculationError.value = 'No se pudo calcular automáticamente. Puedes ingresar el ciclo manualmente.'
        }
      } finally {
        if (sequence === cycleCalculationSequence) isCalculatingCycle.value = false
      }
    }, 250)
  })
}

function cancelCycleCalculation() {
  cycleCalculationSequence += 1
  manualCycleRevision = 0
  if (cycleCalculationTimer) clearTimeout(cycleCalculationTimer)
  cycleCalculationTimer = undefined
  isCalculatingCycle.value = false
  cycleCalculationError.value = ''
}

async function handleSubmit() {
  errors.value = {}
  if (!formData.value.name) errors.value.name = 'El nombre es requerido'
  if (!formData.value.model) errors.value.model = 'El modelo es requerido'
  if (!formData.value.aircraft_type) errors.value.aircraft_type = 'El tipo es requerido'
  if (!formData.value.registration) errors.value.registration = 'La matrícula es requerida'
  if (!formData.value.tacometro) errors.value.tacometro = 'El tacómetro es requerido'
  if (!formData.value.fuel_cap) errors.value.fuel_cap = 'La capacidad de combustible es requerida'
  if (!formData.value.water_cap) errors.value.water_cap = 'La capacidad de agua es requerida'
  if (!formData.value.mixture_cap) errors.value.mixture_cap = 'La capacidad de mezcla es requerida'
  accumulatorFields.forEach(({ key }) => {
    if (formData.value[key] === '') errors.value[key] = 'Este acumulado es requerido'
    else if (Number(formData.value[key]) < 0) errors.value[key] = 'No puede ser negativo'
  })
  if (!formData.value.acumulados_fecha_corte) errors.value.acumulados_fecha_corte = 'La fecha de corte es requerida'

  if (Object.keys(errors.value).length > 0) return

  isSubmitting.value = true
  try {
    const payload = {
      name: formData.value.name,
      model: formData.value.model,
      aircraft_type: formData.value.aircraft_type,
      registration: formData.value.registration,
      registration_status: formData.value.registration_status,
      tacometro: formData.value.tacometro ? parseFloat(formData.value.tacometro) : 0,
      motor_hora: Number(formData.value.motor_hora),
      horas_vuelo: Number(formData.value.horas_vuelo),
      arranques: Number(formData.value.arranques),
      vuelos: Number(formData.value.vuelos),
      fuselaje: Number(formData.value.fuselaje),
      helice: Number(formData.value.helice),
      acumulados_fecha_corte: formData.value.acumulados_fecha_corte ? formatDateForApi(formData.value.acumulados_fecha_corte) : null,
      fuel_cap: formData.value.fuel_cap ? parseFloat(formData.value.fuel_cap) : 0,
      water_cap: formData.value.water_cap ? parseFloat(formData.value.water_cap) : 0,
      mixture_cap: formData.value.mixture_cap ? parseFloat(formData.value.mixture_cap) : 0,
      registration_expiry_date: formData.value.registration_expiry_date ? formatDateForApi(formData.value.registration_expiry_date) : null,
      insurance_expiry_date: formData.value.insurance_expiry_date ? formatDateForApi(formData.value.insurance_expiry_date) : null,
    }

    if (editingAircraft.value) {
      await aircraftApi.update(editingAircraft.value.id, payload)
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Aeronave actualizada', life: 3000 })
    } else {
      await aircraftApi.create(payload)
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Aeronave creada', life: 3000 })
    }
    queryClient.invalidateQueries({ queryKey: ['aircraft'] })
    closeDialog()
  } catch (error: any) {
    if (error.response?.status === 422 && error.response?.data?.errors) {
      const apiErrors = error.response.data.errors
      Object.keys(apiErrors).forEach((key) => {
        errors.value[key] = apiErrors[key][0]
      })
    }
    toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.message || 'Error al guardar aeronave', life: 5000 })
  } finally {
    isSubmitting.value = false
  }
}

function confirmDeleteAircraft(aircraft: Aircraft) {
  deletingAircraft.value = aircraft
  showDeleteDialog.value = true
}

function openAccumulatorsDialog(aircraft: Aircraft) {
  selectedAircraftForAccumulators.value = aircraft
  showAccumulatorsDialog.value = true
}

function accumulatorSummary(aircraft: Aircraft) {
  return [
    { label: 'Ciclo (Ct\'Disk)', value: aircraft.motor_hora ?? '—' },
    { label: 'Horas de Vuelo', value: aircraft.horas_vuelo ?? '—' },
    { label: 'Arranques', value: aircraft.arranques ?? '—' },
    { label: 'Número de Vuelos', value: aircraft.vuelos ?? '—' },
    { label: 'Fuselaje', value: aircraft.fuselaje ?? '—' },
    { label: 'Hélice', value: aircraft.helice ?? '—' },
  ]
}

function formatCutoffDate(value?: string | null) {
  if (!value) return 'Sin definir'

  const match = value.match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}:\d{2})/)
  return match ? `${match[1]} ${match[2]}` : value
}

function parseDateOnly(value?: string | null) {
  if (!value) return null

  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return null

  const [, year, month, day] = match
  return new Date(Number(year), Number(month) - 1, Number(day))
}

async function deleteAircraft() {
  if (!deletingAircraft.value) return
  isDeleting.value = true
  try {
    await aircraftApi.delete(deletingAircraft.value.id)
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Aeronave desactivada', life: 3000 })
    queryClient.invalidateQueries({ queryKey: ['aircraft'] })
    showDeleteDialog.value = false
  } catch (error: any) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.message || 'Error al desactivar', life: 5000 })
  } finally {
    isDeleting.value = false
  }
}

async function restoreAircraft(aircraft: Aircraft) {
  try {
    await aircraftApi.restore(aircraft.id)
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Aeronave reactivada', life: 3000 })
    queryClient.invalidateQueries({ queryKey: ['aircraft'] })
  } catch (error: any) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.message || 'Error al reactivar', life: 5000 })
  }
}

async function openDocumentsDialog(aircraft: Aircraft) {
  selectedAircraftForDocuments.value = aircraft
  showDocumentsDialog.value = true
  await loadAircraftDocuments(aircraft.id)
}

async function loadAircraftDocuments(aircraftId: number) {
  try {
    const response = await documentsApi.getDocuments('aeronave', aircraftId)
    aircraftDocuments.value = response.data
  } catch (error) {
    console.error('Failed to load aircraft documents:', error)
    aircraftDocuments.value = []
  }
}

function onAircraftDocumentsUpdated(documents: Document[]) {
  aircraftDocuments.value = documents
}

function formatDateForApi(date: Date) {
  if (!date) return ''
  return date.toISOString().split('T')[0]
}
</script>
