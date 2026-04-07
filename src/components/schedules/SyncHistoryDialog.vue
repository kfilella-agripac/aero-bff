<template>
  <Dialog
    v-model:visible="isVisible"
    header="Historial de Sincronización SAP"
    modal
    :style="{ width: '800px' }"
    :closable="true"
  >
    <div v-if="scheduleId" class="flex flex-col gap-4">
      <!-- Loading State -->
      <div v-if="isLoading" class="flex justify-center py-8">
        <ProgressSpinner />
      </div>

      <!-- Sync History Table -->
      <div v-else-if="syncHistory.length > 0" class="overflow-x-auto">
        <DataTable
          v-model:expandedRows="expandedRows"
          :value="syncHistory"
          stripedRows
          dataKey="id"
          class="text-sm"
        >
          <Column expander style="width: 3rem" />
          <Column header="Fecha">
            <template #body="{ data }">
              {{ formatDateTime(data.created_at) }}
            </template>
          </Column>
          <Column field="status" header="Estado">
            <template #body="{ data }">
              <Tag
                :severity="getSyncStatusSeverity(data.status)"
                :value="getSyncStatusLabel(data.status)"
                :icon="getSyncStatusIcon(data.status)"
              />
            </template>
          </Column>
          <Column header="Código HTTP">
            <template #body="{ data }">
              {{ data.response_status_code || 'N/A' }}
            </template>
          </Column>
          <Column header="Tiempo Respuesta">
            <template #body="{ data }">
              <span v-if="data.response_time_ms" class="font-mono">
                {{ data.response_time_ms }} ms
              </span>
              <span v-else class="text-surface-400">N/A</span>
            </template>
          </Column>
          <Column header="Reintentos">
            <template #body="{ data }">
              <Badge :value="data.retry_count" :severity="data.retry_count > 0 ? 'warn' : 'info'" />
            </template>
          </Column>
          <Column header="Error">
            <template #body="{ data }">
              <span v-if="data.error_message" class="text-red-600 dark:text-red-400 text-xs">
                {{ truncate(data.error_message, 40) }}
              </span>
              <span v-else class="text-surface-400">—</span>
            </template>
          </Column>

          <!-- Row Expansion: Full Details -->
          <template #expansion="{ data }">
            <div class="p-4 bg-surface-50 dark:bg-surface-900 space-y-3">
              <!-- Request Payload -->
              <div>
                <h5 class="font-semibold text-sm text-surface-700 dark:text-surface-200 mb-1">
                  Request Payload
                </h5>
                <pre class="bg-surface-100 dark:bg-surface-800 rounded p-3 text-xs overflow-x-auto max-h-48">
{{ formatJson(data.request_payload) }}
                </pre>
              </div>

              <!-- Response Payload -->
              <div v-if="data.response_payload">
                <h5 class="font-semibold text-sm text-surface-700 dark:text-surface-200 mb-1">
                  Response Payload
                </h5>
                <pre
                  class="rounded p-3 text-xs overflow-x-auto max-h-48"
                  :class="data.status === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300' : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300'"
                >
{{ formatJson(data.response_payload) }}
                </pre>
              </div>

              <!-- Error Details -->
              <div v-if="data.error_message" class="bg-red-50 dark:bg-red-900/20 rounded p-3">
                <p class="text-sm font-semibold text-red-700 dark:text-red-300 mb-1">
                  Error Details
                </p>
                <p class="text-xs text-red-600 dark:text-red-400">
                  <strong>Type:</strong> {{ data.error_type || 'Unknown' }}
                </p>
                <p class="text-xs text-red-600 dark:text-red-400">
                  <strong>Message:</strong> {{ data.error_message }}
                </p>
              </div>

              <!-- Timestamps -->
              <div class="text-xs text-surface-500 grid grid-cols-2 gap-2">
                <div>
                  <strong>Intentado:</strong> {{ data.attempted_at ? formatDateTime(data.attempted_at) : 'N/A' }}
                </div>
                <div>
                  <strong>Completado:</strong> {{ data.completed_at ? formatDateTime(data.completed_at) : 'N/A' }}
                </div>
              </div>
            </div>
          </template>
        </DataTable>
      </div>

      <!-- Empty State -->
      <div v-else class="text-center py-8 text-surface-500">
        <i class="pi pi-sync text-4xl mb-3 opacity-50"></i>
        <p>No hay registros de sincronización para este programa</p>
      </div>
    </div>

    <template #footer>
      <Button label="Cerrar" @click="handleClose" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { schedulesApi } from '@/api/schedules'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Badge from 'primevue/badge'
import ProgressSpinner from 'primevue/progressspinner'
import type { FlightScheduleSync } from '@/types/schedule'

const props = defineProps<{
  visible: boolean
  scheduleId: number | null
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
}>()

const isVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
})

const expandedRows = ref<Record<number, boolean>>({})

// Fetch sync history
const { data: syncData, isLoading, refetch } = useQuery({
  queryKey: ['sync-history', computed(() => props.scheduleId)],
  queryFn: async () => {
    if (!props.scheduleId) return { sync_history: [] }
    const response = await schedulesApi.getSyncHistory(props.scheduleId)
    return response.data
  },
  enabled: computed(() => props.scheduleId !== null),
})

const syncHistory = computed<FlightScheduleSync[]>(() => {
  return syncData.value?.sync_history || []
})

// Refetch when dialog opens
watch(
  () => props.visible,
  (visible) => {
    if (visible && props.scheduleId) {
      refetch()
    }
  }
)

// Utility functions
function formatDateTime(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatJson(obj: Record<string, unknown> | null): string {
  if (!obj) return 'null'
  try {
    return JSON.stringify(obj, null, 2)
  } catch {
    return String(obj)
  }
}

function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str
  return str.substring(0, maxLength) + '...'
}

function getSyncStatusSeverity(status: string): string {
  const map: Record<string, string> = {
    pending: 'warn',
    success: 'success',
    failed: 'danger',
  }
  return map[status] || 'info'
}

function getSyncStatusLabel(status: string): string {
  const map: Record<string, string> = {
    pending: 'Pendiente',
    success: 'Exitoso',
    failed: 'Fallido',
  }
  return map[status] || status
}

function getSyncStatusIcon(status: string): string {
  const map: Record<string, string> = {
    pending: 'pi pi-clock',
    success: 'pi pi-check-circle',
    failed: 'pi pi-times-circle',
  }
  return map[status] || 'pi pi-circle'
}

function handleClose() {
  emit('update:visible', false)
}
</script>
