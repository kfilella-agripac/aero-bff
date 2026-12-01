<template>
  <div class="p-6 space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white rounded-2xl border border-slate-200 px-6 py-4 shadow-sm gap-4">
      <div>
        <h1 class="text-2xl font-black text-slate-800 flex items-center gap-2">
          <i class="pi pi-pencil text-blue-600"></i>
          Asignación de Vuelos
        </h1>
        <p class="text-xs text-slate-500 mt-1">
          Asigne y actualice en caliente pilotos y aeronaves para las operaciones programadas.
        </p>
      </div>

      <!-- Runway Info / Selector -->
      <div class="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 self-start sm:self-center">
        <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Pista:</span>
        <div v-if="authStore.isAdmin || pistasOptions.length > 1" class="w-48">
          <Dropdown
            v-model="selectedPistaId"
            :options="pistasOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Seleccione pista..."
            class="w-full text-xs"
            @change="refetchSchedules"
          />
        </div>
        <span v-else class="text-sm font-extrabold text-blue-600">
          {{ pistaName }}
        </span>
      </div>
    </div>

    <!-- Date Navigator (Compact) -->
    <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h3 class="text-sm font-bold text-slate-700">Fecha de Operación</h3>
        <p class="text-xs text-slate-500 mt-0.5">Use las flechas o el calendario para cambiar de día.</p>
      </div>
      <div class="flex items-center gap-2">
        <Button
          icon="pi pi-chevron-left"
          severity="secondary"
          outlined
          @click="navigateDate(-1)"
          v-tooltip.top="'Día Anterior'"
          class="w-10 h-10 border-slate-300 text-slate-600 hover:bg-slate-50"
        />
        <Calendar
          v-model="selectedDate"
          dateFormat="yy-mm-dd"
          showIcon
          class="w-44"
          @update:model-value="refetchSchedules"
        />
        <Button
          icon="pi pi-chevron-right"
          severity="secondary"
          outlined
          @click="navigateDate(1)"
          v-tooltip.top="'Día Siguiente'"
          class="w-10 h-10 border-slate-300 text-slate-600 hover:bg-slate-50"
        />
        <Button
          label="Hoy"
          severity="secondary"
          outlined
          @click="goToToday"
          class="h-10 font-bold border-slate-300 text-slate-600 hover:bg-slate-50 text-xs"
        />
      </div>
    </div>

    <!-- Unified List of Flight Schedules -->
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-bold text-slate-800 flex items-center gap-2">
          <span class="w-2.5 h-2.5 bg-blue-600 rounded-full animate-pulse"></span>
          Lista de Programaciones para Asignar
        </h3>
        <span class="text-xs text-slate-500 font-medium">Total del día: {{ schedules.length }} vuelos</span>
      </div>

      <!-- Skeleton Loading -->
      <div v-if="schedulesLoading" class="space-y-4">
        <div v-for="i in 3" :key="i" class="bg-white border border-slate-200 rounded-2xl p-6 h-28 animate-pulse"></div>
      </div>

      <!-- Empty State -->
      <div v-else-if="schedules.length === 0" class="bg-slate-50 rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-500">
        <i class="pi pi-calendar-times text-4xl text-slate-300 mb-2"></i>
        <p class="font-bold">No hay vuelos registrados para esta pista en esta fecha.</p>
        <p class="text-xs text-slate-400 mt-1">
          {{ authStore.isAdmin && !selectedPistaId ? 'Por favor, selecciona una pista arriba para consultar.' : 'Consulte a administración o planifique para ver vuelos aquí.' }}
        </p>
      </div>

      <!-- Schedules List -->
      <div v-else class="space-y-4">
        <div 
          v-for="schedule in schedules" 
          :key="schedule.id"
          class="bg-white rounded-xl border border-slate-200 p-5 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6 shadow-sm hover:shadow-md transition-shadow"
        >
          <!-- Flight info -->
          <div class="flex-1 min-w-[250px]">
            <div class="flex items-center gap-2.5">
              <span class="text-xs font-bold text-slate-400">{{ schedule.code || `Vuelo #${schedule.id}` }}</span>
              
              <!-- Assignment Status Indicator -->
              <Tag
                v-if="schedule.is_blocked"
                severity="danger"
                value="No se Ejecutará"
                icon="pi pi-ban"
                class="text-[9px] font-bold"
              />
              <Tag
                v-else-if="hasActivity(schedule)"
                severity="secondary"
                value="Bloqueado"
                icon="pi pi-lock"
                class="text-[9px] font-bold"
              />
              <Tag
                v-else-if="schedule.piloto_id && schedule.aeronave_id"
                severity="success" 
                value="Asignado" 
                class="text-[9px] font-bold"
              />
              <Tag 
                v-else
                severity="warning" 
                value="Pendiente" 
                class="text-[9px] font-bold"
              />
            </div>
            <h4 class="text-base font-bold text-slate-800 mt-1">
              {{ schedule.finca?.name }}
            </h4>
            <p class="text-xs text-slate-500 mt-0.5">
              <span v-if="selectedPistaId === 'all'" class="mr-1.5">
                Pista: <span class="font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">{{ schedule.pista?.name || 'N/A' }}</span> |
              </span>
              Sector: <span class="font-medium text-slate-700">{{ schedule.sector?.name || 'N/A' }}</span> | 
              Hectáreas: <span class="font-medium text-slate-700">{{ schedule.hectares || '0' }}</span> |
              Estado Plan: <span class="uppercase text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">{{ schedule.status }}</span>
            </p>
          </div>

          <!-- Hot Editing / Quick Assignment -->
          <div class="flex flex-wrap items-end gap-4 min-w-[300px]">
            
            <!-- Aircraft Selector -->
            <div class="flex flex-col w-full sm:w-56">
              <label class="block text-[10px] font-bold text-slate-400 uppercase mb-1">Aeronave</label>
              <Dropdown
                v-model="assignments[schedule.id].aeronave_id"
                :options="aircraftOptions"
                optionLabel="label"
                optionValue="value"
                placeholder="Seleccione aeronave..."
                class="w-full text-xs text-slate-700"
                :disabled="hasActivity(schedule) || !isApproved(schedule) || schedule.is_blocked"
                @change="onAircraftSelected(schedule.id)"
                :optionDisabled="(opt) => opt.disabled"
                showClear
              />
            </div>

            <!-- Pilot Selector -->
            <div class="flex flex-col w-full sm:w-56">
              <label class="block text-[10px] font-bold text-slate-400 uppercase mb-1">Piloto</label>
              <Dropdown
                v-model="assignments[schedule.id].piloto_id"
                :options="getPilotsForAircraft(schedule.id)"
                optionLabel="label"
                optionValue="value"
                placeholder="Seleccione piloto..."
                class="w-full text-xs text-slate-700"
                :disabled="hasActivity(schedule) || !assignments[schedule.id].aeronave_id || !isApproved(schedule) || schedule.is_blocked"
                :optionDisabled="(opt) => opt.disabled"
                showClear
              />
            </div>

            <!-- Action buttons only visible if selection changed -->
            <div v-if="isChanged(schedule.id) && !hasActivity(schedule) && isApproved(schedule) && !schedule.is_blocked" class="flex gap-2 pb-0.5">
              <Button
                icon="pi pi-check"
                severity="success"
                rounded
                size="small"
                v-tooltip.top="'Confirmar cambios'"
                @click="handleAssign(schedule.id)"
                :loading="assignMutation.isPending && selectedAssignId === schedule.id"
              />
              <Button
                icon="pi pi-refresh"
                severity="secondary"
                outlined
                rounded
                size="small"
                v-tooltip.top="'Deshacer cambios'"
                @click="resetAssignment(schedule.id)"
              />
            </div>

            <!-- Info status lock -->
            <div v-if="schedule.is_blocked" class="flex items-center gap-1.5 pb-1">
              <span class="text-[11px] text-red-600 font-semibold italic bg-red-50 px-2.5 py-1 border border-red-200 rounded shadow-sm flex items-center gap-1.5">
                <i class="pi pi-ban text-red-500"></i>
                Programación bloqueada: {{ schedule.block_reason }}
              </span>
            </div>
            <div v-else-if="!isApproved(schedule)" class="flex items-center gap-1.5 pb-1">
              <span class="text-[11px] text-amber-600 font-semibold italic bg-amber-50 px-2.5 py-1 border border-amber-200 rounded shadow-sm flex items-center gap-1.5">
                <i class="pi pi-exclamation-triangle text-amber-500"></i>
                Planificación no aprobada por el Administrador
              </span>
            </div>
            <div v-else-if="hasActivity(schedule)" class="flex items-center gap-1.5 pb-1">
              <span class="text-[11px] text-slate-400 italic">Vuelo con actividad (No modificable)</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <Toast />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { useAuthStore } from '@/stores/auth'
import { schedulesApi } from '@/api/schedules'
import { pilotsApi } from '@/api/pilots'
import { aircraftApi } from '@/api/aircraft'
import { pistasApi } from '@/api/pistas'
import { useToast } from 'primevue/usetoast'
import { format, addDays } from 'date-fns'
import Calendar from 'primevue/calendar'
import Dropdown from 'primevue/dropdown'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import Toast from 'primevue/toast'
import type { FlightSchedule } from '@/types/schedule'
import type { Pilot } from '@/types/pilot'
import type { Aircraft } from '@/types/aircraft'

const authStore = useAuthStore()
const toast = useToast()
const queryClient = useQueryClient()

const selectedDate = ref<Date>(new Date())
const selectedAssignId = ref<number | null>(null)
const selectedPistaId = ref<number | string | null>(authStore.user?.pista_id || null)

// Holds temporary assignment selections per schedule ID
const assignments = reactive<Record<number, { piloto_id: number | null, aeronave_id: number | null }>>({})

// Helper to determine if selection differs from saved DB state
function isChanged(scheduleId: number): boolean {
  const schedule = schedules.value.find(s => s.id === scheduleId)
  if (!schedule) return false
  const selection = assignments[scheduleId]
  if (!selection) return false
  
  return selection.piloto_id !== schedule.piloto_id || selection.aeronave_id !== schedule.aeronave_id
}

function resetAssignment(scheduleId: number) {
  const schedule = schedules.value.find(s => s.id === scheduleId)
  if (schedule) {
    assignments[scheduleId] = {
      piloto_id: schedule.piloto_id ?? null,
      aeronave_id: schedule.aeronave_id ?? null
    }
  }
}

// Queries
const pilotsQuery = useQuery({
  queryKey: ['pilots'],
  queryFn: async () => (await pilotsApi.getAll()).data,
})

const aircraftQuery = useQuery({
  queryKey: ['aircraft'],
  queryFn: async () => (await aircraftApi.getAll()).data,
})

const pistasQuery = useQuery({
  queryKey: ['pistas'],
  queryFn: async () => (await pistasApi.getActive()).data,
})

const schedulesQuery = useQuery({
  queryKey: ['schedules', 'jefe-pista', () => format(selectedDate.value, 'yyyy-MM-dd')],
  queryFn: async () => {
    const formatted = format(selectedDate.value, 'yyyy-MM-dd')
    const response = await schedulesApi.getAll({
      date: formatted,
    })
    return response.data.data
  },
})

const schedules = computed<FlightSchedule[]>(() => {
  const list = schedulesQuery.data.value || []
  if (selectedPistaId.value === 'all') {
    if (authStore.isAdmin) return list
    const userPistaIds = authStore.user?.pistas?.map((p: any) => p.id)
      || authStore.user?.pista_ids
      || (authStore.user?.pista_id ? [authStore.user.pista_id] : [])
    return list.filter((s: FlightSchedule) => userPistaIds.includes(s.pista_id))
  }
  if (!selectedPistaId.value) return []
  return list.filter((s: FlightSchedule) => s.pista_id === selectedPistaId.value)
})

const assignedPilotsOtherPistas = computed<Record<number, string>>(() => {
  const allSchedules = schedulesQuery.data.value || []
  const map: Record<number, string> = {}
  allSchedules.forEach((s: FlightSchedule) => {
    if (s.piloto_id && selectedPistaId.value !== 'all' && s.pista_id !== selectedPistaId.value) {
      map[s.piloto_id] = s.pista?.name || `Pista ${s.pista_id}`
    }
  })
  return map
})

const assignedAircraftsOtherPistas = computed<Record<number, string>>(() => {
  const allSchedules = schedulesQuery.data.value || []
  const map: Record<number, string> = {}
  allSchedules.forEach((s: FlightSchedule) => {
    if (s.aeronave_id && selectedPistaId.value !== 'all' && s.pista_id !== selectedPistaId.value) {
      map[s.aeronave_id] = s.pista?.name || `Pista ${s.aeronave_id}`
    }
  })
  return map
})

const schedulesLoading = computed(() => schedulesQuery.isLoading.value)

const pistaName = computed(() => {
  if (selectedPistaId.value === 'all') {
    return authStore.isAdmin ? 'Todas las pistas' : 'Todas mis pistas'
  }
  if (!selectedPistaId.value || !pistasQuery.data.value) return 'Cargando...'
  const pista = pistasQuery.data.value.find((p: any) => p.id === selectedPistaId.value)
  return pista ? pista.name : 'No asignada'
})

const pistasOptions = computed(() => {
  if (!pistasQuery.data.value) return []

  let availablePistas = pistasQuery.data.value
  if (!authStore.isAdmin && authStore.isJefePista) {
    const userPistaIds = authStore.user?.pistas?.map((p: any) => p.id)
      || authStore.user?.pista_ids
      || (authStore.user?.pista_id ? [authStore.user.pista_id] : [])
    availablePistas = availablePistas.filter((p: any) => userPistaIds.includes(p.id))
  }

  const options = availablePistas.map((p: any) => ({
    value: p.id,
    label: p.name,
  }))

  if (authStore.isAdmin || options.length > 1) {
    options.unshift({
      value: 'all',
      label: authStore.isAdmin ? 'Todas las pistas' : 'Todas mis pistas',
    })
  }

  return options
})

// Sincronizar selectedPistaId cuando el usuario o las pistas sean cargadas
watch([() => authStore.user, pistasQuery.data], ([newUser, newPistas]) => {
  if (!newUser || !newPistas || newPistas.length === 0) return

  if (authStore.isAdmin) {
    if (!selectedPistaId.value) {
      selectedPistaId.value = 'all'
    }
  } else if (authStore.isJefePista) {
    const userPistaIds = newUser.pistas?.map((p: any) => p.id)
      || newUser.pista_ids
      || (newUser.pista_id ? [newUser.pista_id] : [])

    if (userPistaIds.length > 1) {
      if (!selectedPistaId.value) {
        selectedPistaId.value = 'all'
      }
    } else if (userPistaIds.length === 1) {
      selectedPistaId.value = userPistaIds[0]
    }
  }
}, { immediate: true })

// Populate initial values in assignments reactive object when schedules change
watch(schedules, (newSchedules) => {
  newSchedules.forEach(schedule => {
    if (!assignments[schedule.id] || !isChanged(schedule.id)) {
      assignments[schedule.id] = {
        piloto_id: schedule.piloto_id ?? null,
        aeronave_id: schedule.aeronave_id ?? null
      }
    }
  })
}, { immediate: true, deep: true })

// Options computed mapping
const aircraftOptions = computed(() => {
  if (!aircraftQuery.data.value) return []
  return aircraftQuery.data.value
    .filter((a: Aircraft) => {
      if (!a.registration_expiry_date || a.registration_status !== 'active') return false
      return new Date(a.registration_expiry_date) > new Date()
    })
    .map((a: Aircraft) => {
      const otherPista = assignedAircraftsOtherPistas.value[a.id]
      return {
        value: a.id,
        label: `${a.name && a.registration ? `${a.name} (${a.registration})` : (a.name || a.registration)}${otherPista ? ` - Ocupada en ${otherPista}` : ''}`,
        type: a.aircraft_type,
        disabled: !!otherPista
      }
    })
})

function onAircraftSelected(scheduleId: number) {
  assignments[scheduleId].piloto_id = null
}

function getPilotsForAircraft(scheduleId: number) {
  const aeronaveId = assignments[scheduleId]?.aeronave_id
  if (!aeronaveId || !pilotsQuery.data.value || !aircraftQuery.data.value) return []

  const aircraft = aircraftQuery.data.value.find((a: Aircraft) => a.id === aeronaveId)
  if (!aircraft) return []

  const aircraftType = aircraft.aircraft_type
  const schedule = schedules.value.find(s => s.id === scheduleId)

  return pilotsQuery.data.value
    .map((p: Pilot) => {
      const hasLicense = p.licenses?.some(l => l.aircraft_type === aircraftType)
      const hasMedical = p.medical_certificates?.some(c => new Date(c.expiry_date) >= new Date())
      
      // Permitir que aparezca el piloto que actualmente está asignado en la base de datos si la aeronave es la misma
      const isCurrentlyAssigned = schedule && 
        schedule.piloto_id === p.id && 
        assignments[scheduleId]?.aeronave_id === schedule.aeronave_id
      const otherPista = assignedPilotsOtherPistas.value[p.id]

      return { 
        value: p.id, 
        label: `${p.name}${otherPista ? ` - Ocupado en ${otherPista}` : ''}`, 
        valid: (hasLicense && hasMedical) || isCurrentlyAssigned,
        disabled: !!otherPista && !isCurrentlyAssigned
      }
    })
    .filter(p => p.valid)
}

function isApproved(schedule: FlightSchedule): boolean {
  return schedule.approval_status === 'approved' || schedule.approval_status === 'synced'
}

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

// Assignment Mutation
const assignMutation = useMutation({
  mutationFn: async ({ id, piloto_id, aeronave_id }: { id: number, piloto_id: number | null, aeronave_id: number | null }) => {
    return (await schedulesApi.assign(id, { piloto_id, aeronave_id })).data
  },
  onSuccess: (data, variables) => {
    toast.add({
      severity: 'success',
      summary: 'Asignación Confirmada',
      detail: data.message || 'Se asignó correctamente piloto y aeronave al vuelo.',
      life: 3000
    })

    const formattedDate = format(selectedDate.value, 'yyyy-MM-dd')
    
    queryClient.setQueryData(
      ['schedules', 'jefe-pista', formattedDate],
      (oldData: any) => {
        if (!oldData) return undefined
        return oldData.map((s: any) => s.id === variables.id ? data.schedule : s)
      }
    )

    // 2. Invalidate query to trigger background sync with DB
    queryClient.invalidateQueries({ queryKey: ['schedules'] })
  },
  onError: (error: any, variables: any) => {
    const message = error.response?.data?.error?.message || error.response?.data?.message || 'Error al guardar la asignación'
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: message,
      life: 5000
    })
    if (variables && variables.id) {
      resetAssignment(variables.id)
    }
  },
  onSettled: () => {
    selectedAssignId.value = null
  }
})

function handleAssign(scheduleId: number) {
  const selection = assignments[scheduleId]
  if (!selection) return

  selectedAssignId.value = scheduleId
  assignMutation.mutate({
    id: scheduleId,
    piloto_id: selection.piloto_id,
    aeronave_id: selection.aeronave_id
  })
}
</script>
