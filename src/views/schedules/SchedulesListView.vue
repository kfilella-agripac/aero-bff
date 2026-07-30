<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-surface-800 dark:text-surface-50">
          Programas de Vuelo
        </h1>
        <p class="text-surface-500 dark:text-surface-400 mt-1">
          Gestione y apruebe los programas de vuelo
        </p>
      </div>
      <Button
        label="Vista Semanal"
        icon="pi pi-calendar"
        @click="$router.push('/schedules/weekly')"
        outlined
      />
    </div>

    <!-- Filters -->
    <div class="bg-white dark:bg-surface-800 rounded-xl border border-surface-200 dark:border-surface-700 p-4 mb-4">
      <div class="flex flex-wrap gap-4 items-end">
        <!-- Approval Status Filter -->
        <div class="flex flex-col gap-2">
          <label class="text-sm font-medium text-surface-600 dark:text-surface-300">
            Estado de Aprobación
          </label>
          <Select
            v-model="filters.approval_status"
            :options="approvalStatusOptions"
            option-label="label"
            option-value="value"
            placeholder="Todos"
            class="w-48"
            @change="() => refetchSchedules()"
          />
        </div>

        <!-- Status Filter -->
        <div class="flex flex-col gap-2">
          <label class="text-sm font-medium text-surface-600 dark:text-surface-300">
            Estado
          </label>
          <Select
            v-model="filters.status"
            :options="statusOptions"
            option-label="label"
            option-value="value"
            placeholder="Todos"
            class="w-48"
            @change="() => refetchSchedules()"
          />
        </div>

        <!-- Date Range -->
        <div class="flex flex-col gap-2">
          <label class="text-sm font-medium text-surface-600 dark:text-surface-300">
            Desde
          </label>
          <DatePicker
            v-model="filters.date_from"
            dateFormat="yy-mm-dd"
            placeholder="Desde"
            class="w-40"
            @update:model-value="() => refetchSchedules()"
          />
        </div>
        <div class="flex flex-col gap-2">
          <label class="text-sm font-medium text-surface-600 dark:text-surface-300">
            Hasta
          </label>
          <DatePicker
            v-model="filters.date_to"
            dateFormat="yy-mm-dd"
            placeholder="Hasta"
            class="w-40"
            @update:model-value="() => refetchSchedules()"
          />
        </div>

        <!-- Clear Filters -->
        <Button
          label="Limpiar"
          icon="pi pi-filter-slash"
          text
          @click="clearFilters"
        />
      </div>
    </div>

    <!-- DataTable -->
    <div class="bg-white dark:bg-surface-800 rounded-xl border border-surface-200 dark:border-surface-700 overflow-hidden">
      <DataTable
        v-model:expandedRows="expandedRows"
        :value="schedules"
        :loading="isLoading"
        :paginator="true"
        :rows="pagination.per_page"
        :totalRecords="paginationInfo.total"
        :rowsPerPageOptions="[10, 20, 50]"
        stripedRows
        dataKey="id"
        @page="onPageChange"
        @sort="onSortChange"
      >
        <Column expander style="width: 3rem" />
        <Column field="scheduled_date" header="Fecha" sortable>
          <template #body="{ data }">
            {{ formatDate(data.scheduled_date) }}
          </template>
        </Column>
        <Column field="code" header="Código" sortable>
          <template #body="{ data }">
            {{ data.code || 'N/A' }}
          </template>
        </Column>
        <Column field="piloto.name" header="Piloto" sortable>
          <template #body="{ data }">
            {{ data.piloto?.name || 'N/A' }}
          </template>
        </Column>
        <Column field="aeronave.name" header="Aeronave" sortable>
          <template #body="{ data }">
            {{ data.aeronave?.name || 'N/A' }}
          </template>
        </Column>
        <Column field="pista.name" header="Pista" sortable>
          <template #body="{ data }">
            {{ data.pista?.name || data.pista || 'N/A' }}
          </template>
        </Column>
        <Column field="finca.name" header="Finca" sortable>
          <template #body="{ data }">
            {{ data.finca?.name || 'N/A' }}
          </template>
        </Column>
        <Column field="hectares" header="Hectáreas" sortable>
          <template #body="{ data }">
            {{ data.hectares ? `${data.hectares} ha` : 'N/A' }}
          </template>
        </Column>
        <Column header="Vuelos">
          <template #body="{ data }">
            <Badge
              :value="data.flights?.length || 0"
              severity="info"
            />
          </template>
        </Column>
        <Column field="approval_status" header="Estado Aprobación" sortable>
          <template #body="{ data }">
            <div class="flex flex-col gap-1">
              <Tag
                :severity="getApprovalStatusSeverity(data.approval_status)"
                :value="getApprovalStatusLabel(data.approval_status)"
                :icon="getApprovalStatusIcon(data.approval_status)"
              />
              <Tag v-if="data.is_blocked" severity="danger" value="Bloqueado" icon="pi pi-ban" />
            </div>
          </template>
        </Column>
        <Column header="Acciones" style="min-width: 150px">
          <template #body="{ data }">
            <div class="flex gap-1">
              <!-- Approve Button -->
              <Button
                v-if="data.approval_status === 'pending'"
                icon="pi pi-check"
                severity="success"
                text
                rounded
                size="small"
                tooltip="Aprobar"
                :disabled="data.is_blocked"
                @click="openApproveDialog(data.id)"
              />

              <!-- Retry Sync Button -->
              <Button
                v-if="data.approval_status === 'approved'"
                icon="pi pi-sync"
                severity="warn"
                text
                rounded
                size="small"
                tooltip="Reintentar sincronización"
                :disabled="data.is_blocked"
                @click="handleRetrySync(data.id)"
              />

              <!-- Sync History Button -->
              <Button
                v-if="data.approval_status === 'approved' || data.approval_status === 'synced'"
                icon="pi pi-history"
                text
                rounded
                size="small"
                tooltip="Ver historial de sincronización"
                @click="openSyncHistory(data.id)"
              />

              <!-- Block / Unblock Button -->
              <Button
                v-if="canManageBlock && !data.is_blocked"
                icon="pi pi-ban"
                severity="danger"
                text
                rounded
                size="small"
                tooltip="Marcar que el vuelo no se ejecutará"
                :disabled="hasPreflight(data)"
                v-tooltip.top="hasPreflight(data) ? 'No se puede bloquear: ya existe un prevuelo' : ''"
                @click="openBlockScheduleDialog(data, 'block')"
              />
              <Button
                v-if="canManageBlock && data.is_blocked"
                icon="pi pi-lock-open"
                severity="secondary"
                text
                rounded
                size="small"
                tooltip="Desbloquear programación"
                @click="openBlockScheduleDialog(data, 'unblock')"
              />
            </div>
          </template>
        </Column>

        <!-- Row Expansion: Flights -->
        <template #expansion="{ data }">
          <div class="p-4 bg-surface-50 dark:bg-surface-900">
            <div v-if="data.flights && data.flights.length > 0">
              <h4 class="font-semibold mb-3 text-surface-700 dark:text-surface-200">
                Vuelos del Programa
              </h4>
              <FlightList
                :schedule-id="data.id"
                :flights="data.flights"
                :approval-status="data.approval_status"
                :is-blocked="data.is_blocked"
                :block-reason="data.block_reason"
                :has-preflight="hasPreflight(data)"
                @updated="() => onFlightUpdated()"
              />
            </div>
            <div v-else class="text-center py-4 text-surface-500">
              <i class="pi pi-info-circle text-2xl mb-2"></i>
              <p>No hay vuelos registrados para este programa</p>
            </div>
          </div>
        </template>
      </DataTable>
    </div>

    <!-- Approve Schedule Dialog -->
    <ApproveScheduleDialog
      v-model:visible="approveDialogVisible"
      :schedule-id="selectedScheduleId"
      @approved="() => onScheduleApproved()"
    />

    <!-- Sync History Dialog -->
    <SyncHistoryDialog
      v-model:visible="syncHistoryDialogVisible"
      :schedule-id="selectedScheduleId"
    />

    <!-- Block / Unblock Schedule Dialog -->
    <BlockScheduleDialog
      v-if="showBlockDialog && blockDialogSchedule"
      v-model:visible="showBlockDialog"
      :schedule-id="blockDialogSchedule.id"
      :mode="blockDialogMode"
      @blocked="refetchSchedules()"
      @unblocked="refetchSchedules()"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { schedulesApi } from '@/api/schedules'
import { useAuthStore } from '@/stores/auth'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import Badge from 'primevue/badge'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'
import FlightList from '@/components/flights/FlightList.vue'
import ApproveScheduleDialog from '@/components/schedules/ApproveScheduleDialog.vue'
import SyncHistoryDialog from '@/components/schedules/SyncHistoryDialog.vue'
import BlockScheduleDialog from '@/components/schedules/BlockScheduleDialog.vue'
import type { FlightSchedule } from '@/types/schedule'

const queryClient = useQueryClient()
const authStore = useAuthStore()

// Pagination & Sorting
const pagination = reactive({
  page: 1,
  per_page: 20,
})

const sortField = ref('scheduled_date')
const sortOrder = ref('desc')

// Filters
const filters = reactive({
  approval_status: null as string | null,
  status: null as string | null,
  date_from: null as Date | null,
  date_to: null as Date | null,
})

// Expanded rows
const expandedRows = ref<Record<number, boolean>>({})

// Dialogs
const approveDialogVisible = ref(false)
const syncHistoryDialogVisible = ref(false)
const selectedScheduleId = ref<number | null>(null)

// Block/Unblock
const canManageBlock = computed(() => authStore.isAdmin || authStore.isJefePlataforma || authStore.isJefePista)
const showBlockDialog = ref(false)
const blockDialogMode = ref<'block' | 'unblock'>('block')
const blockDialogSchedule = ref<FlightSchedule | null>(null)

function openBlockScheduleDialog(schedule: FlightSchedule, mode: 'block' | 'unblock') {
  blockDialogSchedule.value = schedule
  blockDialogMode.value = mode
  showBlockDialog.value = true
}

function hasPreflight(schedule: FlightSchedule) {
  return !!schedule.prevuelo_cessna || !!schedule.prevuelo_thrush
}

// Filter options
const approvalStatusOptions = [
  { label: 'Todos', value: null },
  { label: 'Pendiente', value: 'pending' },
  { label: 'Aprobado', value: 'approved' },
  { label: 'Sincronizado', value: 'synced' },
]

const statusOptions = [
  { label: 'Todos', value: null },
  { label: 'Programado', value: 'scheduled' },
  { label: 'En progreso', value: 'in_progress' },
  { label: 'Completado', value: 'completed' },
  { label: 'Cancelado', value: 'cancelled' },
]

// Build query params
function buildQueryParams() {
  const params: Record<string, any> = {
    page: pagination.page,
    per_page: pagination.per_page,
    sort_field: sortField.value,
    sort_order: sortOrder.value,
  }

  if (filters.approval_status) {
    params.approval_status = filters.approval_status
  }
  if (filters.status) {
    params.status = filters.status
  }
  if (filters.date_from) {
    params.date_from = formatDateValue(filters.date_from)
  }
  if (filters.date_to) {
    params.date_to = formatDateValue(filters.date_to)
  }

  return params
}

function formatDateValue(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Fetch schedules
const { data: schedulesData, isLoading, refetch: refetchSchedules } = useQuery({
  queryKey: ['schedules', 'list', computed(() => buildQueryParams())],
  queryFn: async () => {
    const response = await schedulesApi.getAll(buildQueryParams())
    return response.data
  },
})

const schedules = computed(() => {
  const data = schedulesData.value
  if (!data) return []
  // Handle paginated response
  return data.data || data
})

const paginationInfo = computed(() => {
  const data = schedulesData.value
  if (!data) return { current_page: 1, last_page: 1, total: 0, per_page: 20 }
  return {
    current_page: data.current_page || 1,
    last_page: data.last_page || 1,
    total: data.total || 0,
    per_page: data.per_page || 20,
  }
})

// Pagination & Sort handlers
function onPageChange(event: any) {
  pagination.page = event.page + 1
  pagination.per_page = event.rows
  refetchSchedules()
}

function onSortChange(event: any) {
  if (event.sortField) {
    sortField.value = event.sortField
    sortOrder.value = event.sortOrder === 1 ? 'asc' : 'desc'
    refetchSchedules()
  }
}

// Utility functions
function formatDate(dateString: string): string {
  const datePart = dateString.split('T')[0]
  const [year, month, day] = datePart.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function getApprovalStatusSeverity(status: string): string {
  const map: Record<string, string> = {
    pending: 'warn',
    approved: 'info',
    synced: 'success',
  }
  return map[status] || 'info'
}

function getApprovalStatusLabel(status: string): string {
  const map: Record<string, string> = {
    pending: 'Pendiente',
    approved: 'Aprobado',
    synced: 'Sincronizado',
  }
  return map[status] || status
}

function getApprovalStatusIcon(status: string): string {
  const map: Record<string, string> = {
    pending: 'pi pi-clock',
    approved: 'pi pi-check-circle',
    synced: 'pi pi-sync',
  }
  return map[status] || 'pi pi-circle'
}

// Actions
function openApproveDialog(id: number) {
  selectedScheduleId.value = id
  approveDialogVisible.value = true
}

function openSyncHistory(id: number) {
  selectedScheduleId.value = id
  syncHistoryDialogVisible.value = true
}

function onScheduleApproved() {
  refetchSchedules()
}

function onFlightUpdated() {
  refetchSchedules()
}

// Retry sync mutation
const retrySyncMutation = useMutation({
  mutationFn: (id: number) => schedulesApi.retrySync(id),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['schedules'] })
  },
})

function handleRetrySync(id: number) {
  retrySyncMutation.mutate(id)
}

function clearFilters() {
  filters.approval_status = null
  filters.status = null
  filters.date_from = null
  filters.date_to = null
  refetchSchedules()
}
</script>
