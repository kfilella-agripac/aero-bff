<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between bg-white rounded-2xl border border-slate-200 px-6 py-4 shadow-sm">
      <div>
        <span class="px-2.5 py-0.5 text-[10px] font-bold bg-blue-50 text-blue-600 rounded-full uppercase tracking-wider">
          Rol: Jefe de Pista
        </span>
        <h2 class="text-xl font-bold text-slate-800 mt-1">
          Pista: <span class="text-blue-600">{{ pistaName }}</span>
        </h2>
      </div>
      <div class="text-sm text-slate-500 font-medium">
        {{ format(selectedDate, 'dd MMMM yyyy') }}
      </div>
    </div>

    <!-- Date Selector for Summary -->
    <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <span class="text-sm font-semibold text-slate-700">Consultar fecha de operaciones:</span>
      <div class="flex items-center gap-2">
        <Button
          icon="pi pi-chevron-left"
          severity="secondary"
          outlined
          @click="navigateDate(-1)"
          class="w-9 h-9 border-slate-300 text-slate-600 hover:bg-slate-50"
        />
        <Calendar
          v-model="selectedDate"
          dateFormat="yy-mm-dd"
          showIcon
          class="w-40"
          @update:model-value="refetchSchedules"
        />
        <Button
          icon="pi pi-chevron-right"
          severity="secondary"
          outlined
          @click="navigateDate(1)"
          class="w-9 h-9 border-slate-300 text-slate-600 hover:bg-slate-50"
        />
        <Button
          label="Hoy"
          severity="secondary"
          outlined
          @click="goToToday"
          class="h-9 font-bold border-slate-300 text-slate-600 hover:bg-slate-50 text-xs"
        />
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center justify-between">
        <div>
          <p class="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Vuelos del Día</p>
          <p class="text-2xl font-extrabold text-slate-800 mt-1">{{ schedules.length }}</p>
        </div>
        <div class="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
          <i class="pi pi-calendar text-lg"></i>
        </div>
      </div>

      <div class="bg-amber-50/50 rounded-2xl border border-amber-200 p-5 shadow-sm flex items-center justify-between">
        <div>
          <p class="text-amber-700 text-xs font-semibold uppercase tracking-wider">Pendientes de Asignar</p>
          <p class="text-2xl font-extrabold text-amber-600 mt-1">{{ pendingSchedules.length }}</p>
        </div>
        <div class="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600">
          <i class="pi pi-exclamation-circle text-lg"></i>
        </div>
      </div>

      <div class="bg-green-50/50 rounded-2xl border border-green-200 p-5 shadow-sm flex items-center justify-between">
        <div>
          <p class="text-green-700 text-xs font-semibold uppercase tracking-wider">Vuelos Asignados</p>
          <p class="text-2xl font-extrabold text-green-600 mt-1">{{ completedAssignments.length }}</p>
        </div>
        <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
          <i class="pi pi-check-circle text-lg"></i>
        </div>
      </div>
    </div>

    <!-- Quick Summary Table -->
    <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <h3 class="text-base font-bold text-slate-800 mb-4">Vista General de Programaciones</h3>
      
      <DataTable
        :value="schedules"
        :loading="schedulesLoading"
        stripedRows
        class="text-xs"
        placeholder="No hay programaciones en este día."
      >
        <template #empty>
          <div class="text-center py-6 text-slate-500">
            No hay programaciones de vuelo registradas para este día en tu pista.
          </div>
        </template>
        <Column field="code" header="Código" sortable />
        <Column field="finca.name" header="Cliente / Finca" sortable />
        <Column field="sector.name" header="Sector" />
        <Column header="Piloto Asignado">
          <template #body="{ data }">
            <span v-if="data.piloto" class="font-medium text-slate-800">{{ data.piloto.name }}</span>
            <span v-else class="text-amber-600 font-semibold italic">Pendiente de asignar</span>
          </template>
        </Column>
        <Column header="Aeronave">
          <template #body="{ data }">
            <span v-if="data.aeronave" class="font-medium text-slate-800">{{ data.aeronave.name }} ({{ data.aeronave.registration }})</span>
            <span v-else class="text-amber-600 font-semibold italic">Pendiente de asignar</span>
          </template>
        </Column>
        <Column header="Estado Asignación">
          <template #body="{ data }">
            <Tag
              v-if="data.is_blocked"
              severity="danger"
              value="No se Ejecutará"
              icon="pi pi-ban"
            />
            <Tag
              v-else
              :severity="hasActivity(data) ? 'secondary' : (data.piloto_id && data.aeronave_id ? 'success' : 'warning')"
              :value="hasActivity(data) ? 'Bloqueado (Con Actividad)' : (data.piloto_id && data.aeronave_id ? 'Asignado' : 'Pendiente')"
              :icon="hasActivity(data) ? 'pi pi-lock' : ''"
            />
          </template>
        </Column>
      </DataTable>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useAuthStore } from '@/stores/auth'
import { schedulesApi } from '@/api/schedules'
import { pistasApi } from '@/api/pistas'
import { format, addDays } from 'date-fns'
import Calendar from 'primevue/calendar'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import type { FlightSchedule } from '@/types/schedule'

const authStore = useAuthStore()

const selectedDate = ref<Date>(new Date())

// Queries
const pistasQuery = useQuery({
  queryKey: ['pistas'],
  queryFn: async () => (await pistasApi.getActive()).data,
})

const schedulesQuery = useQuery({
  queryKey: ['schedules', 'jefe-pista', () => format(selectedDate.value, 'yyyy-MM-dd'), () => authStore.user?.pista_id],
  queryFn: async () => {
    const formatted = format(selectedDate.value, 'yyyy-MM-dd')
    const response = await schedulesApi.getAll({
      pista_id: authStore.user?.pista_id,
      date: formatted,
    })
    return response.data.data
  },
})

const schedules = computed<FlightSchedule[]>(() => {
  return schedulesQuery.data.value || []
})

const schedulesLoading = computed(() => schedulesQuery.isLoading.value)

const pistaName = computed(() => {
  if (!authStore.user?.pista_id || !pistasQuery.data.value) return 'Cargando...'
  const pista = pistasQuery.data.value.find((p: any) => p.id === authStore.user?.pista_id)
  return pista ? pista.name : 'No asignado'
})

const pendingSchedules = computed(() => {
  return schedules.value.filter(s => {
    const isApprovedOrSynced = s.approval_status === 'approved' || s.approval_status === 'synced'
    const isPendingAssign = isApprovedOrSynced && (!s.piloto_id || !s.aeronave_id)
    return isPendingAssign && s.status === 'scheduled' && !s.is_blocked
  })
})

const completedAssignments = computed(() => {
  return schedules.value.filter(s => {
    const isApprovedOrSynced = s.approval_status === 'approved' || s.approval_status === 'synced'
    const isAssigned = isApprovedOrSynced && s.piloto_id && s.aeronave_id
    return isAssigned
  })
})

function refetchSchedules() {
  schedulesQuery.refetch()
}

function navigateDate(days: number) {
  selectedDate.value = addDays(selectedDate.value, days)
  refetchSchedules()
}

function goToToday() {
  selectedDate.value = new Date()
  refetchSchedules()
}

function hasActivity(schedule: FlightSchedule): boolean {
  const hasFlights = !!(schedule.flights && schedule.flights.length > 0)
  const hasPrevueloCessna = !!schedule.prevuelo_cessna
  const hasPrevueloThrush = !!schedule.prevuelo_thrush
  return hasFlights || hasPrevueloCessna || hasPrevueloThrush
}
</script>
