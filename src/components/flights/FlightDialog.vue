<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import InputNumber from 'primevue/inputnumber'
import InputText from 'primevue/inputtext'
import InputMask from 'primevue/inputmask'
import Message from 'primevue/message'
import { flightsApi } from '@/api/flights'
import { schedulesApi } from '@/api/schedules'
import { useToast } from 'primevue/usetoast'
import type { Flight } from '@/types/schedule'

const props = defineProps<{
  visible: boolean
  scheduleId: number
  flight?: Flight | null
}>()

const emit = defineEmits(['update:visible', 'saved'])
const toast = useToast()

const loading = ref(false)
const fetchingTaco = ref(false)
const fetchingStatus = ref(false)
const errors = ref<any>(null)
const warnings = ref<string[]>([])
const operationWarnings = ref<string[]>([])
const isAuthorized = ref(true)
const suggestedTacometro = ref<number | null>(null)

const form = reactive({
  tacometro_salida: null as number | null,
  tacometro_llegada: null as number | null,
  duration: '00:00',
  hectares: null as number | null,
  notes: '',
})

// Validation for manual change warning
const showManualTacoWarning = ref(false)

watch(() => form.tacometro_salida, (newVal) => {
  if (suggestedTacometro.value !== null && newVal !== null) {
    // Only show warning if creating a new flight
    if (!props.flight) {
      showManualTacoWarning.value = Math.abs(newVal - suggestedTacometro.value) > 0.001
    }
  } else {
    showManualTacoWarning.value = false
  }
})

// Conversion Helpers
function decimalToHHmm(decimal: number): string {
  if (!decimal || decimal < 0) return '00:00'
  const totalMinutes = Math.round(decimal * 60)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
}

function HHmmToDecimal(time: string): number {
  if (!time || time.includes('_')) return 0
  const [hours, minutes] = time.split(':').map(Number)
  return hours + (minutes / 60)
}

function minutesToHHmm(minutes: number): string {
  if (minutes === undefined || minutes === null || minutes < 0) return '00:00'
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
}

function HHmmToMinutes(time: string): number {
  if (!time || time.includes('_')) return 0
  const [hours, minutes] = time.split(':').map(Number)
  return (hours * 60) + (minutes || 0)
}

watch(() => props.flight, (val) => {
  if (val) {
    form.tacometro_salida = val.tacometro_salida
    form.tacometro_llegada = val.tacometro_llegada
    form.duration = val.duration ? minutesToHHmm(val.duration) : decimalToHHmm(val.tacometro_llegada - val.tacometro_salida)
    form.hectares = val.hectares || null
    form.notes = val.notes || ''
    suggestedTacometro.value = null // Reset for edit mode
    isAuthorized.value = true // Always authorized for edits
    operationWarnings.value = []
  } else {
    resetForm()
    fetchSuggestedTachometer()
    fetchOperationStatus()
  }
}, { immediate: true })

async function fetchOperationStatus() {
  if (!props.scheduleId) return
  fetchingStatus.value = true
  try {
    const response = await schedulesApi.getOperationStatus(props.scheduleId)
    isAuthorized.value = response.data.is_authorized
    operationWarnings.value = response.data.warnings
  } catch (error) {
    console.error('Error fetching operation status:', error)
  } finally {
    fetchingStatus.value = false
  }
}

async function fetchSuggestedTachometer() {
  fetchingTaco.value = true
  try {
    const response = await flightsApi.latestTacometer(props.scheduleId)
    if (response.data.success) {
      suggestedTacometro.value = response.data.data.aeronave_tacometer
      form.tacometro_salida = suggestedTacometro.value
    }
  } catch (error) {
    console.error('Error fetching suggested tachometer:', error)
  } finally {
    fetchingTaco.value = false
  }
}

// Reactive calculation logic
const isUpdatingFromTaco = ref(false)
const isUpdatingFromDuration = ref(false)

watch(() => [form.tacometro_salida, form.tacometro_llegada], ([newSalida, newLlegada]) => {
  if (isUpdatingFromDuration.value) return
  if (newSalida !== null && newLlegada !== null) {
    isUpdatingFromTaco.value = true
    form.duration = decimalToHHmm(newLlegada - newSalida)
    setTimeout(() => { isUpdatingFromTaco.value = false }, 0)
  }
})

watch(() => form.duration, (newDuration) => {
  if (isUpdatingFromTaco.value) return
  if (form.tacometro_salida !== null && newDuration && !newDuration.includes('_')) {
    isUpdatingFromDuration.value = true
    const decimal = HHmmToDecimal(newDuration)
    form.tacometro_llegada = Number((form.tacometro_salida + decimal).toFixed(2))
    setTimeout(() => { isUpdatingFromDuration.value = false }, 0)
  }
})

function resetForm() {
  form.tacometro_salida = null
  form.tacometro_llegada = null
  form.duration = '00:00'
  form.hectares = null
  form.notes = ''
  errors.value = null
  warnings.value = []
}

async function handleSave() {
  loading.value = true
  errors.value = null
  warnings.value = []

  const payload = {
    ...form,
    duration: HHmmToMinutes(form.duration)
  }

  try {
    if (props.flight) {
      await flightsApi.update(props.flight.id, payload as any)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Vuelo actualizado correctamente',
        life: 3000
      })
    } else {
      const response = await flightsApi.create(props.scheduleId, payload as any)
      if (response.data.warnings && response.data.warnings.length > 0) {
        warnings.value = response.data.warnings
      }
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Vuelo registrado correctamente',
        life: 3000
      })
    }
    
    emit('saved')
    if (warnings.value.length === 0) {
      emit('update:visible', false)
    }
  } catch (error: any) {
    console.error(error)
    if (error.response?.status === 422) {
      errors.value = error.response.data.errors
    } else {
      toast.add({
        severity: 'error',
        summary: 'Error',
        detail: 'No se pudo guardar el vuelo',
        life: 3000
      })
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <Dialog 
    :visible="visible" 
    @update:visible="emit('update:visible', $event)" 
    :header="flight ? 'Editar Vuelo' : 'Registrar Vuelo'" 
    modal 
    :style="{ width: '450px' }"
  >
    <div v-if="!isAuthorized && !flight" class="mb-4">
      <Message severity="error" icon="pi pi-ban" :closable="false">
        <div class="font-bold mb-1">Operación no autorizada</div>
        <ul class="list-disc list-inside text-sm m-0">
          <li v-for="w in operationWarnings" :key="w">{{ w }}</li>
        </ul>
      </Message>
    </div>

    <div v-if="errors?.piloto_id" class="mb-4">
      <Message severity="error" icon="pi pi-exclamation-circle" :closable="false">
        <div class="font-bold mb-1">Límites de Piloto Excedidos</div>
        <p class="text-sm m-0">{{ errors.piloto_id[0] }}</p>
      </Message>
    </div>

    <div class="flex flex-col gap-4 mt-2">
      <div class="field">
        <div class="flex justify-between items-center mb-1">
          <label for="tacometro_salida" class="block font-semibold">Tacómetro Salida</label>
          <i v-if="fetchingTaco" class="pi pi-spin pi-spinner text-gray-400 text-sm"></i>
        </div>
        <InputNumber 
          id="tacometro_salida" 
          v-model="form.tacometro_salida" 
          mode="decimal" 
          :minFractionDigits="2" 
          :maxFractionDigits="2"
          class="w-full"
          :invalid="!!errors?.tacometro_salida"
          placeholder="0.00"
        />
        <small v-if="errors?.tacometro_salida" class="text-red-500">{{ errors.tacometro_salida[0] }}</small>
        
        <div v-if="showManualTacoWarning" class="mt-1">
          <Message severity="warn" :closable="false" class="m-0 py-1 px-2 text-xs">
            Diferente al valor actual de la aeronave ({{ suggestedTacometro }}).
          </Message>
        </div>
      </div>

      <div class="field">
        <label for="tacometro_llegada" class="block font-semibold mb-1">Tacómetro Llegada</label>
        <InputNumber 
          id="tacometro_llegada" 
          v-model="form.tacometro_llegada" 
          mode="decimal" 
          :minFractionDigits="2" 
          :maxFractionDigits="2"
          class="w-full"
          :invalid="!!errors?.tacometro_llegada"
          placeholder="0.00"
        />
        <small v-if="errors?.tacometro_llegada" class="text-red-500">{{ errors.tacometro_llegada[0] }}</small>
      </div>

      <div class="field">
        <label for="duration" class="block font-semibold mb-1">Duración (HH:mm)</label>
        <InputMask 
          id="duration" 
          v-model="form.duration" 
          mask="99:99" 
          placeholder="00:00"
          class="w-full"
        />
      </div>

      <div class="field">
        <label for="hectares" class="block font-semibold mb-1">Hectáreas</label>
        <InputNumber 
          id="hectares" 
          v-model="form.hectares" 
          mode="decimal" 
          :minFractionDigits="2" 
          :maxFractionDigits="2"
          class="w-full"
          placeholder="0.00"
        />
      </div>

      <div class="field">
        <label for="notes" class="block font-semibold mb-1">Notas</label>
        <InputText 
          id="notes" 
          v-model="form.notes" 
          class="w-full" 
          placeholder="Opcional"
        />
      </div>

      <div v-if="warnings.length > 0" class="mt-2">
        <Message severity="warn" icon="pi pi-exclamation-triangle" v-for="w in warnings" :key="w" class="mb-2">
          {{ w }}
        </Message>
      </div>
    </div>

    <template #footer>
      <Button label="Cancelar" icon="pi pi-times" text @click="emit('update:visible', false)" />
      <Button 
        label="Guardar" 
        icon="pi pi-check" 
        :loading="loading" 
        :disabled="!isAuthorized && !flight"
        @click="handleSave" 
      />
    </template>
  </Dialog>
</template>
