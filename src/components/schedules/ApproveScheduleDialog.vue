<template>
  <Dialog
    v-model:visible="isVisible"
    header="Aprobar Programa de Vuelo"
    modal
    :style="{ width: '500px' }"
    :closable="!loading"
  >
    <div v-if="schedule" class="flex flex-col gap-4">
      <!-- Schedule Summary -->
      <div class="bg-surface-50 dark:bg-surface-900 rounded-lg p-4">
        <div class="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span class="text-surface-500 dark:text-surface-400">Fecha:</span>
            <p class="font-medium">{{ formatDate(schedule.scheduled_date) }}</p>
          </div>
          <div>
            <span class="text-surface-500 dark:text-surface-400">Código:</span>
            <p class="font-medium">{{ schedule.code || 'N/A' }}</p>
          </div>
          <div>
            <span class="text-surface-500 dark:text-surface-400">Piloto:</span>
            <p class="font-medium">{{ schedule.piloto?.name || 'N/A' }}</p>
          </div>
          <div>
            <span class="text-surface-500 dark:text-surface-400">Aeronave:</span>
            <p class="font-medium">{{ schedule.aeronave?.name || 'N/A' }}</p>
          </div>
          <div>
            <span class="text-surface-500 dark:text-surface-400">Pista:</span>
            <p class="font-medium">{{ typeof schedule.pista === 'object' ? schedule.pista?.name : schedule.pista || 'N/A' }}</p>
          </div>
          <div>
            <span class="text-surface-500 dark:text-surface-400">Finca:</span>
            <p class="font-medium">{{ schedule.finca?.name || 'N/A' }}</p>
          </div>
        </div>
      </div>

      <!-- Flight Count -->
      <div class="flex items-center gap-2 text-sm">
        <i class="pi pi-info-circle text-blue-500"></i>
        <span>
          Este registro tiene <strong>{{ flightCount }} vuelo(s)</strong> asociado(s).
        </span>
      </div>

      <!-- Warning Message -->
      <Message severity="warn" :closable="false">
        <div class="flex items-start gap-2">
          <i class="pi pi-exclamation-triangle mt-1"></i>
          <div>
            <p class="font-semibold mb-1">Confirmación requerida</p>
            <p class="text-sm">
              Al aprobar el registro, la información de estos vuelos se sincronizará con SAP.
              ¿Está seguro que desea continuar?
            </p>
          </div>
        </div>
      </Message>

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
        label="Aprobar"
        icon="pi pi-check"
        severity="success"
        @click="handleConfirm"
        :loading="loading"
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
import type { FlightSchedule } from '@/types/schedule'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

const props = defineProps<{
  visible: boolean
  scheduleId: number | null
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  approved: []
}>()

const queryClient = useQueryClient()

const isVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
})

const schedule = ref<FlightSchedule | null>(null)
const flightCount = ref(0)
const error = ref<string | null>(null)
const loading = ref(false)

// Fetch schedule data when dialog opens
watch(
  () => props.visible,
  async (visible) => {
    if (visible && props.scheduleId) {
      error.value = null
      schedule.value = null
      flightCount.value = 0

      try {
        const response = await schedulesApi.getApprovalStatus(props.scheduleId)
        schedule.value = response.data.schedule
        flightCount.value = response.data.flight_count
      } catch (err: any) {
        error.value = err.response?.data?.message || 'Error al cargar la información del programa'
      }
    }
  }
)

// Confirm approval mutation
const approveMutation = useMutation({
  mutationFn: (id: number) => schedulesApi.confirmApproval(id),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['schedules'] })
    emit('approved')
    emit('update:visible', false)
  },
  onError: (err: any) => {
    error.value = err.response?.data?.message || 'Error al aprobar el programa de vuelo'
  },
})

function formatDate(dateString: string): string {
  return format(new Date(dateString), "dd 'de' MMMM, yyyy", { locale: es })
}

function handleConfirm() {
  if (!props.scheduleId) return
  loading.value = true
  error.value = null

  approveMutation.mutate(props.scheduleId, {
    onSettled: () => {
      loading.value = false
    },
  })
}

function handleCancel() {
  emit('update:visible', false)
}
</script>
