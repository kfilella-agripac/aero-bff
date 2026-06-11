<template>
  <Dialog
    v-model:visible="isVisible"
    :header="isEditMode ? 'Editar Solicitud de Desbloqueo' : 'Solicitar Desbloqueo de Planificación'"
    modal
    :style="{ width: '600px' }"
    :closable="!loading"
  >
    <div class="flex flex-col gap-4">
      <Message severity="info" :closable="false">
        Use este formulario para solicitar permiso para editar vuelos que ya han sido aprobados. 
        Debe proporcionar una justificación clara y, opcionalmente, evidencia documental.
      </Message>

      <!-- Justification -->
      <div class="flex flex-col gap-2">
        <label for="justification" class="font-black text-sm text-slate-800 uppercase tracking-wide">Justificación del Desbloqueo *</label>
        <Textarea
          id="justification"
          v-model="justification"
          rows="4"
          placeholder="Explique detalladamente por qué necesita editar estos vuelos..."
          class="w-full border-2 border-slate-300 focus:border-blue-500 shadow-sm text-slate-900 font-medium leading-relaxed"
          :class="{ 'p-invalid': submitted && !isJustificationValid }"
        />
        <small v-if="submitted && !isJustificationValid" class="p-error font-bold text-red-600">
          {{ justification.length === 0 ? 'La justificación es obligatoria' : 'La justificación debe ser más descriptiva (mín. 10 caracteres)' }}
        </small>
      </div>

      <!-- Flight Selection -->
      <div class="flex flex-col gap-2">
        <label class="font-black text-sm text-slate-800 uppercase tracking-wide">Alcance: Vuelos a permitir edición</label>
        <div class="flex items-center gap-3 mb-2 p-3 bg-blue-50 border-2 border-blue-200 rounded-xl shadow-sm">
          <Checkbox v-model="allWeek" :binary="true" inputId="allWeek" class="scale-125" />
          <label for="allWeek" class="text-sm font-black cursor-pointer text-blue-900 uppercase">Toda la semana completa</label>
        </div>
        
        <div v-if="!allWeek" class="border-2 border-slate-200 rounded-xl p-3 bg-slate-50 max-h-56 overflow-y-auto shadow-inner">
          <div v-for="s in schedules" :key="s.id" class="flex items-center gap-3 mb-2 last:mb-0 hover:bg-white p-2.5 rounded-lg border border-transparent hover:border-slate-300 transition-all shadow-sm">
            <Checkbox 
              v-model="selectedFlightIds" 
              :value="s.id" 
              :inputId="'flight-' + s.id" 
              class="scale-110"
            />
            <label :for="'flight-' + s.id" class="text-sm cursor-pointer text-slate-800 font-bold flex flex-col">
              <span class="text-blue-700 text-xs uppercase tracking-tight">Vuelo ID: {{ s.id }}</span>
              <span><span class="text-slate-900">{{ formatDate(s.scheduled_date) }}</span> - {{ s.piloto?.name }} ({{ s.aeronave?.name }})</span>
            </label>
          </div>
          <div v-if="schedules.length === 0" class="text-sm text-slate-500 italic p-4 text-center bg-white rounded-lg border border-dashed border-slate-300">
            No hay vuelos disponibles para desbloquear.
          </div>
        </div>
        <small v-if="submitted && !allWeek && selectedFlightIds.length === 0" class="p-error font-bold text-red-600">
          Debe marcar al menos un vuelo específico de la lista
        </small>
      </div>

      <!-- Evidence Documents -->
      <div class="flex flex-col gap-2">
        <label class="font-black text-sm text-slate-800 uppercase tracking-wide">Evidencia Documental (Opcional, máx 5)</label>
        <div class="bg-white border-2 border-slate-200 rounded-xl p-4 shadow-sm">
          <DocumentUploader
            v-if="unlockRequestId || isEditMode"
            documentable-type="weekly_unlock_request"
            :documentable-id="unlockRequestId"
            :initial-documents="existingRequest?.documents || []"
            @documents-updated="handleDocumentsUpdated"
          />
          <div v-else class="p-8 border-2 border-dashed border-slate-300 rounded-xl text-center text-slate-500 text-sm italic bg-slate-50/50">
            <i class="pi pi-cloud-upload text-4xl mb-3 block text-slate-300"></i>
            Guarde primero la solicitud para habilitar la carga de documentos.
          </div>
        </div>
      </div>

      <!-- Error Message -->
      <Message v-if="error" severity="error" :closable="false">
        {{ error }}
      </Message>
    </div>

    <template #footer>
      <Button
        label="Cancelar"
        icon="pi pi-times"
        text
        @click="handleCancel"
        :disabled="loading"
      />
      <Button
        v-if="!unlockRequestId || (isEditMode && !submitted)"
        :label="isEditMode ? 'Guardar Cambios' : 'Enviar Solicitud'"
        :icon="isEditMode ? 'pi pi-save' : 'pi pi-send'"
        @click="handleSubmit"
        :loading="loading"
      />
      <Button
        v-else-if="!isEditMode"
        label="Cerrar"
        icon="pi pi-check"
        severity="success"
        @click="handleCancel"
      />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { schedulesApi } from '@/api/schedules'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import Message from 'primevue/message'
import Textarea from 'primevue/textarea'
import Checkbox from 'primevue/checkbox'
import DocumentUploader from '@/components/documents/DocumentUploader.vue'
import type { FlightSchedule, WeeklyUnlockRequest } from '@/types/schedule'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

const props = defineProps<{
  visible: boolean
  week: number
  year: number
  schedules: FlightSchedule[]
  existingRequest?: WeeklyUnlockRequest | null
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  requested: []
  updated: []
}>()

const queryClient = useQueryClient()

const isVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
})

const justification = ref('')
const allWeek = ref(true)
const selectedFlightIds = ref<number[]>([])
const unlockRequestId = ref<number | null>(null)
const error = ref<string | null>(null)
const loading = ref(false)
const submitted = ref(false)

const isEditMode = computed(() => !!props.existingRequest)
const isJustificationValid = computed(() => justification.value.length >= 10)
const isSelectionValid = computed(() => allWeek.value || selectedFlightIds.value.length > 0)

// Reset form when dialog opens or existingRequest changes
watch(
  () => props.visible,
  (visible) => {
    if (visible) {
      if (props.existingRequest) {
        justification.value = props.existingRequest.justification
        allWeek.value = !props.existingRequest.specific_flight_ids || props.existingRequest.specific_flight_ids.length === 0
        selectedFlightIds.value = props.existingRequest.specific_flight_ids || []
        unlockRequestId.value = props.existingRequest.id
      } else {
        justification.value = ''
        allWeek.value = true
        selectedFlightIds.value = []
        unlockRequestId.value = null
      }
      error.value = null
      submitted.value = false
    }
  },
  { immediate: true }
)

const requestMutation = useMutation({
  mutationFn: (data: any) => {
    if (isEditMode.value && unlockRequestId.value) {
      return schedulesApi.updateUnlockRequest(unlockRequestId.value, data)
    }
    return schedulesApi.requestUnlockWeek(props.year, props.week, data)
  },
  onSuccess: (response) => {
    if (!isEditMode.value) {
      unlockRequestId.value = response.data.unlock_request.id
      emit('requested')
    } else {
      emit('updated')
      emit('update:visible', false)
    }
    queryClient.invalidateQueries({ queryKey: ['schedules'] })
  },
  onError: (err: any) => {
    error.value = err.response?.data?.message || 'Error al procesar la solicitud'
  },
})

async function handleSubmit() {
  submitted.value = true
  
  if (!isJustificationValid.value || !isSelectionValid.value) return

  loading.value = true
  error.value = null

  const data = {
    justification: justification.value,
    specific_flight_ids: allWeek.value ? null : selectedFlightIds.value,
  }

  requestMutation.mutate(data, {
    onSettled: () => {
      loading.value = false
    },
  })
}

function handleCancel() {
  emit('update:visible', false)
}

function handleDocumentsUpdated(updatedDocs: any[]) {
  // Update local reference if needed, although DocumentUploader handles its own state
  if (props.existingRequest) {
    props.existingRequest.documents = updatedDocs
  }
}

function formatDate(dateString: string): string {
  return format(new Date(dateString), "dd 'de' MMM", { locale: es })
}
</script>
