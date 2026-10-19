<template>
  <Dialog
    v-model:visible="visible"
    modal
    :closable="true"
    :draggable="false"
    class="w-full max-w-4xl"
  >
    <template #header>
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
          <i :class="isEditMode ? 'pi pi-pencil' : 'pi pi-calendar-plus'" class="text-blue-600 text-xl"></i>
        </div>
        <div>
          <h2 class="text-xl font-bold text-slate-800">{{ isEditMode ? 'Editar Horario de Vuelo' : 'Crear Horario de Vuelo' }}</h2>
          <p class="text-sm text-slate-500">{{ isEditMode ? 'Modificar detalles del vuelo con validación' : 'Programar un nuevo vuelo con validación' }}</p>
        </div>
      </div>
    </template>

    <!-- Lock Warning -->
    <Message v-if="isEditMode && isLocked" severity="warn" class="mb-4" :closable="false">
      <div class="flex items-center gap-2">
        <i class="pi pi-lock"></i>
        <span>Este vuelo ya ha sido aprobado y está bloqueado. Para editarlo, debe solicitar un desbloqueo al administrador.</span>
      </div>
    </Message>
    <Message v-if="isOrderLinked" severity="info" class="mb-4" :closable="false">
      Esta planificación está vinculada a la orden {{ fumigationOrder?.code || schedule?.fumigation_order?.code }}. La ubicación y los productos se administran desde la orden.
    </Message>

    <div v-if="isEditMode">
      <TabView>
        <TabPanel value="details" header="Detalles del Vuelo">
          <div class="pt-4">
            <FlightForm 
              v-model="formData" 
              :errors="errors" 
              :disabled="isLocked"
              :is-edit-mode="isEditMode"
              :valid-aircraft-options="validAircraftOptions"
              :valid-pilots-for-aircraft="validPilotsForAircraft"
              :pista-options="pistaOptions"
              :farm-options="farmOptions"
              :finca-sector-options="fincaSectorOptions"
              :zona-options="zonaOptions"
              :sector-options="sectorOptions"
              :products-options="productOptions"
              :selected-aircraft="selectedAircraft"
              :selected-farm="selectedFarm"
              :selected-finca-sector="selectedFincaSector"
              :validation-summary="validationSummary"
              :loading-states="loadingStates"
              :location-locked="isOrderLinked"
              :hide-products="isOrderLinked"
              :max-hectares="fumigationOrder ? Number(fumigationOrder.planning_summary.remaining_hectares) : undefined"
              @aircraft-change="onAircraftChange"
              @submit="handleSubmit"
            />
          </div>
        </TabPanel>
        <TabPanel value="documents" header="Documentos">
          <div class="pt-4">
            <DocumentUploader
              :documentable-type="documentableType"
              :documentable-id="scheduleId"
              document-type="flight_document"
              :initial-documents="documents"
              @documents-updated="onDocumentsUpdated"
            />
          </div>
        </TabPanel>
        <TabPanel value="products" header="Productos">
          <div class="pt-4">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-bold text-slate-800 flex items-center gap-2">
                <i class="pi pi-box text-blue-600"></i>
                Productos y Dosis
              </h3>
              <Button 
                type="button" 
                label="Añadir Producto" 
                icon="pi pi-plus" 
                size="small" 
                outlined 
                @click="addProduct"
                :disabled="isLocked || isOrderLinked"
              />
            </div>

            <div ref="productsList" class="space-y-4">
              <div v-if="!formData.products || formData.products.length === 0" class="text-center py-6 bg-slate-50 rounded-lg border border-dashed border-slate-300">
                <p class="text-slate-500 text-sm">No se han registrado productos para este vuelo.</p>
              </div>

              <div 
                v-for="(product, index) in formData.products" 
                :key="index"
                class="p-4 bg-slate-50 rounded-xl border border-slate-200 relative group overflow-hidden"
              >
                <Button 
                  type="button" 
                  icon="pi pi-trash" 
                  severity="danger" 
                  text 
                  rounded 
                  class="absolute top-2 right-2" 
                  @click="removeProduct(index)"
                  :disabled="isLocked || isOrderLinked"
                />
                
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] gap-4 pr-10">
                  <div class="min-w-0">
                    <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Producto</label>
                    <Dropdown
                      v-model="product.product_id"
                      :options="productOptions"
                      optionLabel="label"
                      optionValue="value"
                      placeholder="Seleccionar..."
                      class="w-full min-w-0"
                      filter
                      :disabled="isLocked || isOrderLinked"
                    />
                  </div>
                  <div class="min-w-0">
                    <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Dosis (L/has)</label>
                    <InputNumber
                      v-model="product.dose"
                      :min="0"
                      :minFractionDigits="4"
                      :maxFractionDigits="6"
                      class="w-full min-w-0"
                      inputClass="w-full min-w-0"
                      fluid
                      @input="(e: InputNumberInputEvent) => updateProductQuantity(index, 'dose', e.value)"
                      :disabled="isLocked || isOrderLinked"
                    />
                  </div>
                  <div class="min-w-0">
                    <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Hectáreas</label>
                    <InputNumber
                      v-model="product.hectares"
                      :min="0"
                      class="w-full min-w-0"
                      inputClass="w-full min-w-0"
                      fluid
                      @input="(e: InputNumberInputEvent) => updateProductQuantity(index, 'hectares', e.value)"
                      :disabled="isLocked"
                    />
                  </div>
                  <div class="min-w-0">
                    <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Total (L/KG)</label>
                    <InputNumber
                      v-model="product.quantity"
                      disabled
                      :minFractionDigits="2"
                      class="w-full min-w-0"
                      inputClass="w-full min-w-0"
                      fluid
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TabPanel>
      </TabView>
    </div>
    <div v-else class="pt-2">
      <FlightForm 
        v-model="formData" 
        :errors="errors" 
        :disabled="false"
        :is-edit-mode="false"
        :valid-aircraft-options="validAircraftOptions"
        :valid-pilots-for-aircraft="validPilotsForAircraft"
        :pista-options="pistaOptions"
        :farm-options="farmOptions"
        :finca-sector-options="fincaSectorOptions"
        :zona-options="zonaOptions"
        :sector-options="sectorOptions"
        :products-options="productOptions"
        :selected-aircraft="selectedAircraft"
        :selected-farm="selectedFarm"
        :selected-finca-sector="selectedFincaSector"
        :validation-summary="validationSummary"
        :loading-states="loadingStates"
        :location-locked="isOrderLinked"
        :hide-products="isOrderLinked"
        :max-hectares="fumigationOrder ? Number(fumigationOrder.planning_summary.remaining_hectares) : undefined"
        @aircraft-change="onAircraftChange"
        @submit="handleSubmit"
      />
    </div>

    <template #footer>
      <div class="flex justify-end gap-3">
        <Button
          label="Cancelar"
          severity="secondary"
          outlined
          @click="closeDialog"
          :disabled="isSubmitting"
        />
        <Button
          v-if="!isLocked"
          :label="isEditMode ? 'Guardar Cambios' : 'Crear Vuelo'"
          icon="pi pi-check"
          @click="handleSubmit"
          :loading="isSubmitting"
          :disabled="!canSubmit"
        />
        <Button
          v-else
          label="Cerrar"
          icon="pi pi-times"
          @click="closeDialog"
        />
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, watch } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { pilotsApi } from '@/api/pilots'
import { aircraftApi } from '@/api/aircraft'
import { fincasApi } from '@/api/fincas'
import { pistasApi } from '@/api/pistas'
import { schedulesApi } from '@/api/schedules'
import { zonaApi } from '@/api/zonas'
import { productsApi } from '@/api/products'
import { fincaSectorsApi } from '@/api/fincaSectors'
import { sectorsApi } from '@/api/sectors'
import { format } from 'date-fns'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import Message from 'primevue/message'
import TabView from 'primevue/tabview'
import TabPanel from 'primevue/tabpanel'
import Dropdown from 'primevue/dropdown'
import InputNumber from 'primevue/inputnumber'
import type { InputNumberInputEvent } from 'primevue/inputnumber'
import DocumentUploader from '@/components/documents/DocumentUploader.vue'
import FlightForm from './FlightForm.vue'
import { useToast } from 'primevue/usetoast'
import type { Aircraft } from '@/types/aircraft'
import type { Pilot } from '@/types/pilot'
import type { FlightSchedule } from '@/types/schedule'
import type { Product } from '@/types/product'
import type { FumigationOrder } from '@/types/fumigationOrder'
import { normalizeLaravelErrors, parseLocalDate } from '@/utils/fumigationOrders'

const props = defineProps<{
  visible: boolean
  schedule?: FlightSchedule
  fumigationOrder?: FumigationOrder
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  'created': []
  'updated': []
  'edit-schedule': [schedule: FlightSchedule]
}>()

const toast = useToast()
const queryClient = useQueryClient()

const visible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
})

const isEditMode = computed(() => !!props.schedule)
const isOrderLinked = computed(() => !!props.fumigationOrder || !!props.schedule?.fumigation_order_id)
const isLocked = computed(() => props.schedule?.approval_status === 'approved' || props.schedule?.approval_status === 'synced' || !!props.schedule?.is_blocked)

const documentableType = 'flight_schedule'
const scheduleId = computed(() => props.schedule?.id ?? null)
const documents = ref<any[]>([])

function onDocumentsUpdated(updatedDocs: any[]) {
  documents.value = updatedDocs
}

const formData = ref({
  scheduled_date: null as Date | null,
  code: '',
  piloto_id: null as number | null,
  aeronave_id: null as number | null,
  pista_id: null as number | null,
  finca_id: null as number | null,
  zona_id: null as number | null,
  sector_id: null as number | null,
  finca_sector_id: null as number | null,
  hectares: null as number | null,
  estimated_tachometer_hours: 0 as number,
  notes: '',
  products: [] as Array<{
    product_id: number | null
    dose: number
    hectares: number
    quantity: number
  }>,
})

const errors = ref<Record<string, string>>({})
const isSubmitting = ref(false)
const isInternalChange = ref(false)
const productsList = ref<HTMLElement | null>(null)

// Fetch products
const productsQuery = useQuery({
  queryKey: ['products'],
  queryFn: async () => {
    const response = await productsApi.getAll()
    return response.data
  },
})

const productOptions = computed(() => {
  const data = productsQuery.data.value
  if (!data) return []

  const products = Array.isArray(data) ? data : data.data

  return products.map((product: Product) => ({
    value: product.id,
    label: `${product.name} (${product.unit})`,
    product: product,
  }))
})

async function addProduct() {
  formData.value.products = [
    ...formData.value.products,
    {
      product_id: null,
      dose: 0,
      hectares: formData.value.hectares || 0,
      quantity: 0,
    },
  ]

  await nextTick()
  productsList.value?.lastElementChild?.scrollIntoView({
    block: 'nearest',
    behavior: 'smooth',
  })
}

function removeProduct(index: number) {
  formData.value.products = formData.value.products.filter((_, productIndex) => productIndex !== index)
}

function updateProductQuantity(index: number, field?: 'dose' | 'hectares', value?: string | number | null) {
  const product = formData.value.products[index]
  if (!product) return

  if (field) {
    product[field] = Number(value) || 0
  }

  product.quantity = Number((product.dose * product.hectares).toFixed(2))
}

// Queries
const pilotsQuery = useQuery({
  queryKey: ['pilots'],
  queryFn: async () => (await pilotsApi.getAll()).data,
  staleTime: 0,
})

const aircraftQuery = useQuery({
  queryKey: ['aircraft'],
  queryFn: async () => (await aircraftApi.getAll()).data,
  staleTime: 0,
})

const fincasQuery = useQuery({
  queryKey: ['farms'],
  queryFn: async () => (await fincasApi.getAll()).data,
  staleTime: 0,
})

const pistasQuery = useQuery({
  queryKey: ['pistas'],
  queryFn: async () => (await pistasApi.getActive()).data,
  staleTime: 0,
})

const zonasQuery = useQuery({
  queryKey: ['zonas'],
  queryFn: async () => (await zonaApi.getAll()).data,
  staleTime: 0,
})

const sectorsQuery = useQuery({
  queryKey: ['sectors'],
  queryFn: async () => (await sectorsApi.getAll()).data,
})

const fincaSectorsQuery = useQuery({
  queryKey: ['fincaSectors', () => formData.value.finca_id],
  queryFn: async () => {
    if (!formData.value.finca_id) return []
    return (await fincaSectorsApi.getForFinca(formData.value.finca_id)).data
  },
  enabled: computed(() => !!formData.value.finca_id),
  staleTime: 0,
})

const loadingStates = computed(() => ({
  pilots: pilotsQuery.isLoading.value,
  aircraft: aircraftQuery.isLoading.value,
  farms: fincasQuery.isLoading.value,
  pistas: pistasQuery.isLoading.value,
  zonas: zonasQuery.isLoading.value,
  sectors: fincaSectorsQuery.isLoading.value,
}))

// Options
const validAircraftOptions = computed(() => {
  if (!aircraftQuery.data.value) return []
  return aircraftQuery.data.value
    .filter((a: Aircraft) => {
      if (!a.registration_expiry_date || a.registration_status !== 'active') return false
      return new Date(a.registration_expiry_date) > new Date()
    })
    .map((a: Aircraft) => ({
      value: a.id,
      label: a.name && a.registration ? `${a.name} (${a.registration})` : (a.name || a.registration),
      type: a.aircraft_type,
      registration: a.registration,
      valid: true,
    }))
})

const selectedAircraft = computed(() => {
  if (!formData.value.aeronave_id || !aircraftQuery.data.value) return null
  return aircraftQuery.data.value.find((a: Aircraft) => a.id === formData.value.aeronave_id)
})

const validPilotsForAircraft = computed(() => {
  if (!pilotsQuery.data.value) return []
  
  if (!formData.value.aeronave_id || !selectedAircraft.value) {
    return pilotsQuery.data.value
      .map((p: Pilot) => {
        const hasMedical = p.medical_certificates?.some(c => new Date(c.expiry_date) >= new Date())
        return { value: p.id, label: p.name, valid: !!hasMedical }
      })
      .filter(p => p.valid)
  }

  const aircraftType = selectedAircraft.value.aircraft_type
  return pilotsQuery.data.value
    .map((p: Pilot) => {
      const hasLicense = p.licenses?.some(l => l.aircraft_type === aircraftType)
      const hasMedical = p.medical_certificates?.some(c => new Date(c.expiry_date) >= new Date())
      return { value: p.id, label: p.name, valid: !!hasLicense && !!hasMedical }
    })
    .filter(p => p.valid)
})

const farmOptions = computed(() => {
  if (!fincasQuery.data.value) return []
  return fincasQuery.data.value.map((f: any) => ({ value: f.id, label: `${f.name} - ${f.location_name}`, has: f.has }))
})

const selectedFarm = computed(() => {
  if (!formData.value.finca_id || !fincasQuery.data.value) return null
  return fincasQuery.data.value.find((f: any) => f.id === formData.value.finca_id)
})

const fincaSectorOptions = computed(() => {
  if (!fincaSectorsQuery.data.value) return []
  return fincaSectorsQuery.data.value.map((s: any) => ({ value: s.id, label: s.name, has: s.has }))
})

const selectedFincaSector = computed(() => {
  if (!formData.value.finca_sector_id || !fincaSectorsQuery.data.value) return null
  return fincaSectorsQuery.data.value.find((s: any) => s.id === formData.value.finca_sector_id)
})

const pistaOptions = computed(() => {
  if (!pistasQuery.data.value) return []
  return pistasQuery.data.value.map((p: any) => ({ value: p.id, label: p.location ? `${p.name} - ${p.location}` : p.name }))
})

const zonaOptions = computed(() => {
  if (!zonasQuery.data.value) return []
  return zonasQuery.data.value.map((z: any) => ({ value: z.id, label: z.name }))
})

const sectorOptions = computed(() => {
  if (!sectorsQuery.data.value) return []
  return sectorsQuery.data.value
    .filter((sector) => !formData.value.zona_id || sector.zona_id === formData.value.zona_id)
    .map((sector) => ({ value: sector.id, label: sector.name }))
})

// Logic
watch(() => formData.value.finca_id, (newFincaId) => {
  if (isInternalChange.value) return
  if (newFincaId && selectedFarm.value?.has && (!formData.value.hectares)) {
    formData.value.hectares = selectedFarm.value.has
  }
  formData.value.finca_sector_id = null
})

watch(() => formData.value.finca_sector_id, (newSectorId) => {
  if (isInternalChange.value) return
  if (newSectorId && selectedFincaSector.value?.has) {
    formData.value.hectares = selectedFincaSector.value.has
  }
})

const validationSummary = computed(() => {
  const errs: string[] = []
  if (!formData.value.scheduled_date) errs.push('La fecha de vuelo es requerida')
  if (!formData.value.pista_id) errs.push('La pista es requerida')
  if (!formData.value.finca_id) errs.push('La finca es requerida')
  if (props.fumigationOrder && (!formData.value.hectares || formData.value.hectares > Number(props.fumigationOrder.planning_summary.remaining_hectares))) errs.push('Las hectáreas deben estar dentro del saldo de la orden')
  return { canCreate: errs.length === 0, errors: errs }
})

const canSubmit = computed(() => validationSummary.value.canCreate && !isSubmitting.value && !isLocked.value)

function onAircraftChange() {
  formData.value.piloto_id = null
}

const createMutation = useMutation({
  mutationFn: async (data: any) => (await schedulesApi.create(data)).data,
  onSuccess: (data) => {
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Horario de vuelo creado exitosamente', life: 3000 })
    queryClient.invalidateQueries({ queryKey: ['schedules'] })
    emit('created')
    if (data.schedule?.id) emit('edit-schedule', data.schedule)
    closeDialog()
  },
  onError: (error: any) => {
    let message = error.response?.data?.error?.message || 
                  error.response?.data?.message || 
                  'Error al crear el horario de vuelo'
    
    errors.value = normalizeLaravelErrors(error)
    // Check for pilot tachometer limit errors
    if (error.response?.status === 422 && error.response.data.errors?.piloto_id) {
      message = error.response.data.errors.piloto_id[0]
      errors.value.piloto_id = message
    }

    toast.add({
      severity: 'error',
      summary: 'Error de Validación',
      detail: message,
      life: 5000,
    })
  },
})

const updateMutation = useMutation({
  mutationFn: async ({ id, data }: { id: number; data: any }) => (await schedulesApi.update(id, data)).data,
  onSuccess: () => {
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Horario de vuelo actualizado exitosamente', life: 3000 })
    queryClient.invalidateQueries({ queryKey: ['schedules'] })
    emit('updated')
    closeDialog()
  },
  onError: (error: any) => {
    let message = error.response?.data?.error?.message || 
                  error.response?.data?.message || 
                  'Error al actualizar el horario de vuelo'

    errors.value = normalizeLaravelErrors(error)
    // Check for pilot tachometer limit errors
    if (error.response?.status === 422 && error.response.data.errors?.piloto_id) {
      message = error.response.data.errors.piloto_id[0]
      errors.value.piloto_id = message
    }

    toast.add({
      severity: 'error',
      summary: 'Error de Validación',
      detail: message,
      life: 5000,
    })
  },
})

async function handleSubmit() {
  if (!validationSummary.value.canCreate || isLocked.value) return
  isSubmitting.value = true
  try {
    const payload: Record<string, any> = {
      scheduled_date: format(formData.value.scheduled_date!, 'yyyy-MM-dd'),
      code: formData.value.code || undefined,
      piloto_id: formData.value.piloto_id,
      aeronave_id: formData.value.aeronave_id,
      pista_id: formData.value.pista_id,
      finca_id: formData.value.finca_id,
      zona_id: formData.value.zona_id || undefined,
      sector_id: formData.value.sector_id || undefined,
      finca_sector_id: formData.value.finca_sector_id || undefined,
      hectares: formData.value.hectares || undefined,
      estimated_tachometer_hours: formData.value.estimated_tachometer_hours || 0,
      notes: formData.value.notes || undefined,
      fumigation_order_id: props.fumigationOrder?.id ?? props.schedule?.fumigation_order_id ?? undefined,
    }
    if (!isOrderLinked.value) {
      payload.products = formData.value.products
        .filter(p => p.product_id !== null)
        .map(p => ({
          product_id: p.product_id as number,
          dose: p.dose,
          hectares: p.hectares,
          quantity: p.quantity,
        }))
    }
    if (isEditMode.value && props.schedule) {
      await updateMutation.mutateAsync({ id: props.schedule.id, data: payload })
    } else {
      await createMutation.mutateAsync(payload)
    }
  } finally {
    isSubmitting.value = false
  }
}

function closeDialog() {
  visible.value = false
  resetForm()
}

function resetForm() {
  formData.value = {
    scheduled_date: null, code: '', piloto_id: null, aeronave_id: null,
    pista_id: null, finca_id: null, zona_id: null, sector_id: null, finca_sector_id: null,
    hectares: null, estimated_tachometer_hours: 0, notes: '', products: [],
  }
  errors.value = {}
}

// Reset form when dialog closes or when schedule changes
watch(visible, async (newValue) => {
  if (!newValue) {
    resetForm()
    documents.value = []
  } else if (props.schedule) {
    await populateFormForEdit()
  } else {
    if (props.fumigationOrder) {
      populateFormForOrder()
    }
    await loadNextCode()
  }
})

async function loadNextCode() {
  try {
    const res = await schedulesApi.getNextCode()
    if (res.data?.data?.next_code) {
      formData.value.code = String(res.data.data.next_code)
    }
  } catch (err) {
    console.error('Error al obtener próximo código:', err)
  }
}

watch(() => props.schedule, async (newSchedule) => {
  if (newSchedule && visible.value) {
    await populateFormForEdit()
  }
})

async function populateFormForEdit() {
  if (!props.schedule) return
  isInternalChange.value = true
  const dateStr = props.schedule.scheduled_date
  const [y, m, d] = dateStr.split('T')[0].split('-').map(Number)
  formData.value = {
    scheduled_date: new Date(y, m - 1, d),
    code: props.schedule.code || '',
    piloto_id: props.schedule.piloto_id ?? null,
    aeronave_id: props.schedule.aeronave_id ?? null,
    pista_id: props.schedule.pista_id,
    finca_id: props.schedule.finca_id,
    zona_id: props.schedule.zona_id || null,
    sector_id: props.schedule.sector_id || null,
    finca_sector_id: props.schedule.finca_sector_id || null,
    hectares: props.schedule.hectares || null,
    estimated_tachometer_hours: props.schedule.estimated_tachometer_hours || 0,
    notes: props.schedule.notes || '',
    products: props.schedule.products?.map(p => ({
      product_id: p.id,
      dose: p.pivot.dose,
      hectares: p.pivot.hectares,
      quantity: p.pivot.quantity,
    })) || [],
  }
  setTimeout(() => { isInternalChange.value = false }, 0)
}

function populateFormForOrder() {
  if (!props.fumigationOrder) return
  isInternalChange.value = true
  formData.value.scheduled_date = parseLocalDate(props.fumigationOrder.application_date)
  formData.value.finca_id = props.fumigationOrder.finca_id
  formData.value.zona_id = props.fumigationOrder.zona_id
  formData.value.sector_id = props.fumigationOrder.sector_id || null
  formData.value.finca_sector_id = props.fumigationOrder.finca_sector_id || null
  formData.value.hectares = Number(props.fumigationOrder.planning_summary.remaining_hectares)
  formData.value.products = []
  setTimeout(() => { isInternalChange.value = false }, 0)
}
</script>
