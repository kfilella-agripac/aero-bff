<template>
  <Dialog
    v-model:visible="visible"
    modal
    :closable="true"
    :draggable="false"
    class="w-full max-w-2xl"
  >
    <template #header>
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
          <i class="pi pi-calendar-plus text-blue-600 text-xl"></i>
        </div>
        <div>
          <h2 class="text-xl font-bold text-slate-800">Create Flight Schedule</h2>
          <p class="text-sm text-slate-500">Schedule a new flight with validation</p>
        </div>
      </div>
    </template>

    <form @submit.prevent="handleSubmit" class="space-y-4">
      <!-- Date Selection -->
      <div>
        <label for="date" class="block text-sm font-semibold text-slate-700 mb-2">
          Flight Date <span class="text-red-500">*</span>
        </label>
        <Calendar
          id="date"
          v-model="formData.scheduled_date"
          dateFormat="yy-mm-dd"
          :minDate="new Date()"
          showIcon
          class="w-full"
          :invalid="!!errors.scheduled_date"
        />
        <small v-if="errors.scheduled_date" class="text-red-500">{{ errors.scheduled_date }}</small>
      </div>

      <!-- Pilot Selection -->
      <div>
        <label for="pilot" class="block text-sm font-semibold text-slate-700 mb-2">
          Pilot <span class="text-red-500">*</span>
        </label>
        <Dropdown
          id="pilot"
          v-model="formData.piloto_id"
          :options="validPilotsForAircraft"
          optionLabel="label"
          optionValue="value"
          placeholder="Select a pilot"
          class="w-full"
          :loading="pilotsQuery.isLoading.value"
          :invalid="!!errors.piloto_id"
          :disabled="!formData.aeronave_id"
        >
          <template #value="{ value }">
            <div v-if="value" class="flex items-center gap-2">
              <i class="pi pi-user text-blue-600"></i>
              <span>{{ getPilotLabel(value) }}</span>
            </div>
            <span v-else class="text-slate-400">
              {{ formData.aeronave_id ? 'Select a pilot' : 'Select aircraft first' }}
            </span>
          </template>
          <template #option="{ option }">
            <div class="flex items-center justify-between w-full">
              <div class="flex items-center gap-2">
                <i class="pi pi-user text-blue-600"></i>
                <span>{{ option.label }}</span>
              </div>
              <Tag v-if="option.valid" severity="success" value="Valid" icon="pi pi-check" rounded />
              <Tag v-else severity="danger" value="Invalid" icon="pi pi-times" rounded />
            </div>
          </template>
        </Dropdown>
        <small v-if="errors.piloto_id" class="text-red-500">{{ errors.piloto_id }}</small>
        <small v-else-if="!formData.aeronave_id" class="text-slate-500">
          Please select an aircraft first to see available pilots
        </small>
      </div>

      <!-- Aircraft Selection -->
      <div>
        <label for="aircraft" class="block text-sm font-semibold text-slate-700 mb-2">
          Aircraft <span class="text-red-500">*</span>
        </label>
        <Dropdown
          id="aircraft"
          v-model="formData.aeronave_id"
          :options="validAircraftOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Select an aircraft"
          class="w-full"
          :loading="aircraftQuery.isLoading.value"
          :invalid="!!errors.aeronave_id"
          @change="onAircraftChange"
        >
          <template #value="{ value }">
            <div v-if="value" class="flex items-center gap-2">
              <i class="pi pi-send text-green-600"></i>
              <span>{{ getAircraftLabel(value) }}</span>
            </div>
            <span v-else class="text-slate-400">Select an aircraft</span>
          </template>
          <template #option="{ option }">
            <div class="flex items-center justify-between w-full">
              <div class="flex items-center gap-2">
                <i class="pi pi-send text-green-600"></i>
                <div>
                  <div>{{ option.label }}</div>
                  <small class="text-slate-500">{{ option.type }} - {{ option.registration }}</small>
                </div>
              </div>
              <Tag v-if="option.valid" severity="success" value="Valid" icon="pi pi-check" rounded />
              <Tag v-else severity="danger" value="Expired" icon="pi pi-times" rounded />
            </div>
          </template>
        </Dropdown>
        <small v-if="errors.aeronave_id" class="text-red-500">{{ errors.aeronave_id }}</small>
        <small v-else-if="selectedAircraft" class="text-slate-500">
          Registration expires: {{ formatDate(selectedAircraft.registration_expiry_date) }}
        </small>
      </div>

      <!-- Pista (Runway) -->
      <div>
        <label for="pista" class="block text-sm font-semibold text-slate-700 mb-2">
          Pista (Runway) <span class="text-red-500">*</span>
        </label>
        <Dropdown
          id="pista"
          v-model="formData.pista_id"
          :options="pistaOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Select a pista"
          class="w-full"
          :loading="pistasQuery.isLoading.value"
          :invalid="!!errors.pista_id"
          filter
        >
          <template #value="{ value }">
            <div v-if="value" class="flex items-center gap-2">
              <i class="pi pi-map text-purple-600"></i>
              <span>{{ getPistaLabel(value) }}</span>
            </div>
            <span v-else class="text-slate-400">Select a pista</span>
          </template>
          <template #option="{ option }">
            <div class="flex items-center gap-2">
              <i class="pi pi-map text-purple-600"></i>
              <span>{{ option.label }}</span>
            </div>
          </template>
        </Dropdown>
        <small v-if="errors.pista_id" class="text-red-500">{{ errors.pista_id }}</small>
      </div>

      <!-- Farm Selection -->
      <div>
        <label for="farm" class="block text-sm font-semibold text-slate-700 mb-2">
          Farm <span class="text-red-500">*</span>
        </label>
        <Dropdown
          id="farm"
          v-model="formData.finca_id"
          :options="farmOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Select a farm"
          class="w-full"
          :loading="farmsQuery.isLoading.value"
          :invalid="!!errors.finca_id"
          filter
        >
          <template #value="{ value }">
            <div v-if="value" class="flex items-center gap-2">
              <i class="pi pi-map-marker text-orange-600"></i>
              <span>{{ getFarmLabel(value) }}</span>
            </div>
            <span v-else class="text-slate-400">Select a farm</span>
          </template>
        </Dropdown>
        <small v-if="errors.finca_id" class="text-red-500">{{ errors.finca_id }}</small>
      </div>

      <!-- Notes -->
      <div>
        <label for="notes" class="block text-sm font-semibold text-slate-700 mb-2">
          Notes (Optional)
        </label>
        <Textarea
          id="notes"
          v-model="formData.notes"
          rows="3"
          placeholder="Add any additional notes..."
          class="w-full"
        />
      </div>

      <!-- Validation Summary -->
      <div v-if="validationSummary" class="mt-4">
        <Message v-if="!validationSummary.canCreate" severity="error" :closable="false">
          <div class="space-y-1">
            <p class="font-semibold">Cannot create flight - validation errors:</p>
            <ul class="list-disc list-inside text-sm">
              <li v-for="(error, idx) in validationSummary.errors" :key="idx">{{ error }}</li>
            </ul>
          </div>
        </Message>
        <Message v-else severity="success" :closable="false">
          <div class="flex items-center gap-2">
            <i class="pi pi-check-circle"></i>
            <span class="font-semibold">Ready to create flight - all validations passed!</span>
          </div>
        </Message>
      </div>
    </form>

    <template #footer>
      <div class="flex justify-end gap-3">
        <Button
          label="Cancel"
          severity="secondary"
          outlined
          @click="closeDialog"
          :disabled="isSubmitting"
        />
        <Button
          label="Create Flight"
          icon="pi pi-check"
          @click="handleSubmit"
          :loading="isSubmitting"
          :disabled="!canSubmit"
        />
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { pilotsApi } from '@/api/pilots'
import { aircraftApi } from '@/api/aircraft'
import { farmsApi } from '@/api/farms'
import { pistasApi } from '@/api/pistas'
import { schedulesApi } from '@/api/schedules'
import { format } from 'date-fns'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import Calendar from 'primevue/calendar'
import Dropdown from 'primevue/dropdown'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Tag from 'primevue/tag'
import Message from 'primevue/message'
import { useToast } from 'primevue/usetoast'
import type { Aircraft } from '@/types/aircraft'
import type { Pilot } from '@/types/pilot'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  'created': []
}>()

const toast = useToast()
const queryClient = useQueryClient()

const visible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
})

const formData = ref({
  scheduled_date: null as Date | null,
  piloto_id: null as number | null,
  aeronave_id: null as number | null,
  pista_id: null as number | null,
  finca_id: null as number | null,
  notes: '',
})

const errors = ref<Record<string, string>>({})
const isSubmitting = ref(false)

// Fetch pilots
const pilotsQuery = useQuery({
  queryKey: ['pilots'],
  queryFn: async () => {
    const response = await pilotsApi.getAll()
    return response.data
  },
})

// Fetch aircraft
const aircraftQuery = useQuery({
  queryKey: ['aircraft'],
  queryFn: async () => {
    const response = await aircraftApi.getAll()
    return response.data
  },
})

// Fetch farms
const farmsQuery = useQuery({
  queryKey: ['farms'],
  queryFn: async () => {
    const response = await farmsApi.getAll()
    return response.data
  },
})

// Fetch pistas
const pistasQuery = useQuery({
  queryKey: ['pistas'],
  queryFn: async () => {
    const response = await pistasApi.getActive()
    return response.data
  },
})

// Filter ONLY valid aircraft (with valid registration)
const validAircraftOptions = computed(() => {
  if (!aircraftQuery.data.value) return []

  return aircraftQuery.data.value
    .filter((aircraft: Aircraft) => {
      // Must have registration_expiry_date
      if (!aircraft.registration_expiry_date) return false
      // Must be active status
      if (aircraft.registration_status !== 'active') return false
      // Must not be expired
      const expiryDate = new Date(aircraft.registration_expiry_date)
      return expiryDate > new Date()
    })
    .map((aircraft: Aircraft) => ({
      value: aircraft.id,
      label: `${aircraft.name}`,
      type: aircraft.aircraft_type,
      registration: aircraft.registration,
      valid: true,
      aircraft: aircraft,
    }))
})

const selectedAircraft = computed(() => {
  if (!formData.value.aeronave_id || !aircraftQuery.data.value) return null
  return aircraftQuery.data.value.find((a: Aircraft) => a.id === formData.value.aeronave_id)
})

// Filter pilots based on selected aircraft type and valid licenses
const validPilotsForAircraft = computed(() => {
  if (!formData.value.aeronave_id || !pilotsQuery.data.value || !selectedAircraft.value) {
    return []
  }

  const aircraftType = selectedAircraft.value.aircraft_type

  return pilotsQuery.data.value
    .map((pilot: Pilot) => {
      const license = pilot.licenses?.find(
        (l) => l.aircraft_type === aircraftType
      )

      const isValid = license &&
        license.status === 'active' &&
        license.expiry_date &&
        new Date(license.expiry_date) > new Date()

      return {
        value: pilot.id,
        label: pilot.name,
        valid: isValid,
        pilot: pilot,
      }
    })
    .filter((p) => p.valid) // ONLY show valid pilots
})

const farmOptions = computed(() => {
  if (!farmsQuery.data.value) return []
  return farmsQuery.data.value.map((farm: any) => ({
    value: farm.id,
    label: `${farm.name} - ${farm.location_name}`,
  }))
})

const pistaOptions = computed(() => {
  if (!pistasQuery.data.value) return []
  return pistasQuery.data.value.map((pista: any) => ({
    value: pista.id,
    label: pista.location ? `${pista.name} - ${pista.location}` : pista.name,
  }))
})

const validationSummary = computed(() => {
  const errors: string[] = []

  if (!formData.value.scheduled_date) errors.push('Flight date is required')
  if (!formData.value.aeronave_id) errors.push('Aircraft is required')
  if (!formData.value.piloto_id) errors.push('Pilot is required')
  if (!formData.value.pista_id) errors.push('Pista is required')
  if (!formData.value.finca_id) errors.push('Farm is required')

  return {
    canCreate: errors.length === 0,
    errors,
  }
})

const canSubmit = computed(() => {
  return validationSummary.value.canCreate && !isSubmitting.value
})

function onAircraftChange() {
  // Reset pilot selection when aircraft changes
  formData.value.piloto_id = null
}

function getPilotLabel(pilotId: number) {
  const option = validPilotsForAircraft.value.find((p) => p.value === pilotId)
  return option?.label || ''
}

function getAircraftLabel(aircraftId: number) {
  const option = validAircraftOptions.value.find((a) => a.value === aircraftId)
  return option?.label || ''
}

function getFarmLabel(farmId: number) {
  const option = farmOptions.value.find((f) => f.value === farmId)
  return option?.label || ''
}

function getPistaLabel(pistaId: number) {
  const option = pistaOptions.value.find((p) => p.value === pistaId)
  return option?.label || ''
}

function formatDate(dateString?: string) {
  if (!dateString) return 'N/A'
  // Extract just the date portion (YYYY-MM-DD) to avoid timezone shifts
  const datePart = dateString.split('T')[0]
  const [year, month, day] = datePart.split('-').map(Number)
  return format(new Date(year, month - 1, day), 'MMM dd, yyyy')
}

const createMutation = useMutation({
  mutationFn: async (data: any) => {
    const response = await schedulesApi.create(data)
    return response.data
  },
  onSuccess: () => {
    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: 'Flight schedule created successfully',
      life: 3000,
    })
    queryClient.invalidateQueries({ queryKey: ['schedules'] })
    emit('created')
    closeDialog()
  },
  onError: (error: any) => {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.response?.data?.message || 'Failed to create flight schedule',
      life: 5000,
    })
  },
})

async function handleSubmit() {
  errors.value = {}

  if (!validationSummary.value.canCreate) {
    toast.add({
      severity: 'warn',
      summary: 'Validation Error',
      detail: 'Please fill in all required fields',
      life: 3000,
    })
    return
  }

  isSubmitting.value = true

  try {
    const payload = {
      scheduled_date: formData.value.scheduled_date
        ? format(formData.value.scheduled_date, 'yyyy-MM-dd')
        : '',
      piloto_id: formData.value.piloto_id,
      aeronave_id: formData.value.aeronave_id,
      pista_id: formData.value.pista_id,
      finca_id: formData.value.finca_id,
      notes: formData.value.notes || undefined,
    }

    await createMutation.mutateAsync(payload)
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
    scheduled_date: null,
    piloto_id: null,
    aeronave_id: null,
    pista_id: null,
    finca_id: null,
    notes: '',
  }
  errors.value = {}
}

// Reset form when dialog closes
watch(visible, (newValue) => {
  if (!newValue) {
    resetForm()
  }
})
</script>
