<template>
  <div class="p-6">
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-slate-800">Panel de Control</h1>
      <p class="text-slate-600 mt-1">
        {{ authStore.isAdmin ? 'Resumen de operaciones de vuelo' : 'Resumen de mi actividad de vuelo' }}
      </p>
    </div>

    <!-- Pilot Tachometer Limits (Only for Pilots) -->
    <div v-if="authStore.isPilot" class="mb-8">
      <div v-if="tachometerLimitsQuery.isLoading.value" class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Skeleton height="160px" borderRadius="12px" />
        <Skeleton height="160px" borderRadius="12px" />
        <Skeleton height="160px" borderRadius="12px" />
      </div>
      <div v-else-if="tachometerLimitsQuery.data.value" class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Daily Limit -->
        <div class="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-bold text-slate-700">Límite Diario</h3>
            <i class="pi pi-clock text-blue-500"></i>
          </div>
          <div class="space-y-4">
            <div class="flex justify-between items-end">
              <span class="text-2xl font-bold text-slate-800">{{ tachometerLimitsQuery.data.value.usage.daily.toFixed(2) }}</span>
              <span class="text-sm text-slate-500">/ {{ tachometerLimitsQuery.data.value.limits.daily.toFixed(2) }} hrs</span>
            </div>
            <ProgressBar 
              :value="calculatePercentage(tachometerLimitsQuery.data.value.usage.daily, tachometerLimitsQuery.data.value.limits.daily)"
              :showValue="false"
              :class="getProgressClass(tachometerLimitsQuery.data.value.usage.daily, tachometerLimitsQuery.data.value.limits.daily)"
            />
            <p class="text-xs text-slate-500 text-right">
              Restante: {{ tachometerLimitsQuery.data.value.remaining.daily.toFixed(2) }} hrs
            </p>
          </div>
        </div>

        <!-- Monthly Limit -->
        <div class="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-bold text-slate-700">Límite Mensual</h3>
            <i class="pi pi-calendar text-purple-500"></i>
          </div>
          <div class="space-y-4">
            <div class="flex justify-between items-end">
              <span class="text-2xl font-bold text-slate-800">{{ tachometerLimitsQuery.data.value.usage.monthly.toFixed(2) }}</span>
              <span class="text-sm text-slate-500">/ {{ tachometerLimitsQuery.data.value.limits.monthly.toFixed(2) }} hrs</span>
            </div>
            <ProgressBar 
              :value="calculatePercentage(tachometerLimitsQuery.data.value.usage.monthly, tachometerLimitsQuery.data.value.limits.monthly)"
              :showValue="false"
              :class="getProgressClass(tachometerLimitsQuery.data.value.usage.monthly, tachometerLimitsQuery.data.value.limits.monthly)"
            />
            <p class="text-xs text-slate-500 text-right">
              Restante: {{ tachometerLimitsQuery.data.value.remaining.monthly.toFixed(2) }} hrs
            </p>
          </div>
        </div>

        <!-- Yearly Limit -->
        <div class="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-bold text-slate-700">Límite Anual</h3>
            <i class="pi pi-chart-line text-green-500"></i>
          </div>
          <div class="space-y-4">
            <div class="flex justify-between items-end">
              <span class="text-2xl font-bold text-slate-800">{{ tachometerLimitsQuery.data.value.usage.yearly.toFixed(2) }}</span>
              <span class="text-sm text-slate-500">/ {{ tachometerLimitsQuery.data.value.limits.yearly.toFixed(2) }} hrs</span>
            </div>
            <ProgressBar 
              :value="calculatePercentage(tachometerLimitsQuery.data.value.usage.yearly, tachometerLimitsQuery.data.value.limits.yearly)"
              :showValue="false"
              :class="getProgressClass(tachometerLimitsQuery.data.value.usage.yearly, tachometerLimitsQuery.data.value.limits.yearly)"
            />
            <p class="text-xs text-slate-500 text-right">
              Restante: {{ tachometerLimitsQuery.data.value.remaining.yearly.toFixed(2) }} hrs
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Statistics Cards -->
    <div v-if="authStore.isAdmin && overviewQuery.data.value" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div 
        class="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-shadow duration-200 cursor-pointer"
        @click="$router.push('/pilots')"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="text-slate-600 text-sm font-medium mb-1">Total Pilotos</p>
            <p class="text-3xl font-bold text-slate-800">{{ overviewQuery.data.value.total_pilots }}</p>
          </div>
          <div class="w-14 h-14 bg-blue-100 rounded-lg flex items-center justify-center">
            <i class="pi pi-users text-2xl text-blue-600"></i>
          </div>
        </div>
      </div>

      <div 
        class="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-shadow duration-200 cursor-pointer"
        @click="$router.push('/aircraft')"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="text-slate-600 text-sm font-medium mb-1">Total Aeronaves</p>
            <p class="text-3xl font-bold text-slate-800">{{ overviewQuery.data.value.total_aircraft }}</p>
          </div>
          <div class="w-14 h-14 bg-green-100 rounded-lg flex items-center justify-center">
            <i class="pi pi-send text-2xl text-green-600"></i>
          </div>
        </div>
      </div>

      <div 
        class="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-shadow duration-200 cursor-pointer"
        @click="$router.push('/schedules/weekly')"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="text-slate-600 text-sm font-medium mb-1">Vuelos Esta Semana</p>
            <p class="text-3xl font-bold text-slate-800">{{ overviewQuery.data.value.flights_this_week }}</p>
          </div>
          <div class="w-14 h-14 bg-purple-100 rounded-lg flex items-center justify-center">
            <i class="pi pi-calendar text-2xl text-purple-600"></i>
          </div>
        </div>
      </div>

      <div 
        class="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-shadow duration-200 cursor-pointer"
        @click="showAlertsDialog = true"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="text-slate-600 text-sm font-medium mb-1">Alertas Críticas</p>
            <p class="text-3xl font-bold text-red-600">{{ overviewQuery.data.value.critical_alerts }}</p>
          </div>
          <div class="w-14 h-14 bg-red-100 rounded-lg flex items-center justify-center">
            <i class="pi pi-exclamation-triangle text-2xl text-red-600"></i>
          </div>
        </div>
      </div>
    </div>

    <!-- Document Alerts -->
    <div v-if="authStore.isAdmin" class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      <!-- Expired Documents -->
      <div class="bg-white rounded-xl border border-slate-200 p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-slate-800">Documentos Vencidos</h2>
          <Tag severity="danger" :value="expiredQuery.data.value?.total_expired || 0" rounded />
        </div>
        <div v-if="expiredQuery.data.value && expiredQuery.data.value.total_expired > 0" class="space-y-3">
          <div
            v-for="cert in expiredQuery.data.value.medical_certificates"
            :key="'mc-' + cert.pilot_id"
            class="p-4 bg-red-50 rounded-lg border border-red-200 hover:shadow-sm transition-shadow cursor-pointer"
            @click="$router.push('/documents')"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold text-slate-800">{{ cert.pilot_name }}</p>
                <p class="text-sm text-slate-600">Certificado Médico</p>
              </div>
              <Tag severity="danger" value="Vencida" rounded />
            </div>
          </div>
          <div
            v-for="reg in expiredQuery.data.value.aircraft_registrations"
            :key="'ar-' + reg.aircraft_id"
            class="p-4 bg-red-50 rounded-lg border border-red-200 hover:shadow-sm transition-shadow cursor-pointer"
            @click="$router.push('/documents')"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold text-slate-800">{{ reg.aircraft_name }}</p>
                <p class="text-sm text-slate-600">Matrícula - {{ reg.registration }}</p>
              </div>
              <Tag severity="danger" value="Vencida" rounded />
            </div>
          </div>
        </div>
        <div v-else-if="expiredQuery.data.value" class="text-center py-8 text-slate-500">
          <i class="pi pi-check-circle text-5xl text-green-500 mb-3 block"></i>
          <p class="font-medium">No hay documentos vencidos</p>
        </div>
        <div v-else-if="expiredQuery.isLoading.value" class="space-y-3">
          <Skeleton height="80px" borderRadius="12px" />
          <Skeleton height="80px" borderRadius="12px" />
        </div>
      </div>

      <!-- Expiring Soon -->
      <div class="bg-white rounded-xl border border-slate-200 p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-slate-800">Por Vencer (30 días)</h2>
          <Tag severity="warn" :value="expiringQuery.data.value?.total_expiring || 0" rounded />
        </div>
        <div v-if="expiringQuery.data.value && expiringQuery.data.value.total_expiring > 0" class="space-y-3">
          <div
            v-for="cert in expiringQuery.data.value.medical_certificates"
            :key="'mc-' + cert.pilot_id"
            class="p-4 bg-amber-50 rounded-lg border border-amber-200 hover:shadow-sm transition-shadow cursor-pointer"
            @click="$router.push('/documents')"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold text-slate-800">{{ cert.pilot_name }}</p>
                <p class="text-sm text-slate-600">Certificado Médico</p>
              </div>
              <Tag severity="warn" :value="`${Math.round(cert.days_until_expiry)} días`" rounded />
            </div>
          </div>
          <div
            v-for="reg in expiringQuery.data.value.aircraft_registrations"
            :key="'ar-' + reg.aircraft_id"
            class="p-4 bg-amber-50 rounded-lg border border-amber-200 hover:shadow-sm transition-shadow cursor-pointer"
            @click="$router.push('/documents')"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold text-slate-800">{{ reg.aircraft_name }}</p>
                <p class="text-sm text-slate-600">Matrícula</p>
              </div>
              <Tag severity="warn" :value="`${Math.round(reg.days_until_expiry)} días`" rounded />
            </div>
          </div>
        </div>
        <div v-else-if="expiringQuery.data.value" class="text-center py-8 text-slate-500">
          <i class="pi pi-check-circle text-5xl text-green-500 mb-3 block"></i>
          <p class="font-medium">No hay documentos por vencer</p>
        </div>
        <div v-else-if="expiringQuery.isLoading.value" class="space-y-3">
          <Skeleton height="80px" borderRadius="12px" />
          <Skeleton height="80px" borderRadius="12px" />
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <button
        v-if="authStore.isAdmin"
        @click="$router.push('/schedules/weekly')"
        class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all duration-200 hover:shadow-lg"
      >
        <i class="pi pi-calendar text-xl"></i>
        <span>Ver Horario Semanal</span>
      </button>
      <button
        v-if="authStore.isAdmin"
        @click="$router.push('/documents')"
        class="bg-slate-600 hover:bg-slate-700 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all duration-200 hover:shadow-lg"
      >
        <i class="pi pi-file text-xl"></i>
        <span>Ver Todos los Documentos</span>
      </button>
      <button
        v-if="authStore.isAdmin"
        @click="$router.push('/pilots')"
        class="bg-slate-600 hover:bg-slate-700 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all duration-200 hover:shadow-lg"
      >
        <i class="pi pi-users text-xl"></i>
        <span>Administrar Pilotos</span>
      </button>

      <!-- Pilot Quick Actions -->
      <button
        v-if="authStore.isPilot"
        @click="$router.push('/aircraft')"
        class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all duration-200 hover:shadow-lg"
      >
        <i class="pi pi-send text-xl"></i>
        <span>Ver Aeronaves</span>
      </button>
      <button
        v-if="authStore.isPilot"
        @click="$router.push('/pilots')"
        class="bg-slate-600 hover:bg-slate-700 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all duration-200 hover:shadow-lg"
      >
        <i class="pi pi-user text-xl"></i>
        <span>Mi Perfil de Piloto</span>
      </button>
    </div>

    <!-- Critical Alerts Dialog -->
    <Dialog v-model:visible="showAlertsDialog" modal header="Alertas Críticas" :style="{ width: '500px' }">
      <div class="space-y-4">
        <p class="text-slate-600">Las alertas críticas son documentos que ya han vencido y requieren atención inmediata:</p>
        
        <div v-if="expiredQuery.data.value && expiredQuery.data.value.total_expired > 0" class="space-y-3">
          <div
            v-for="cert in expiredQuery.data.value.medical_certificates"
            :key="'dal-' + cert.pilot_id"
            class="p-3 bg-red-50 rounded-lg border border-red-200"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold text-slate-800">{{ cert.pilot_name }}</p>
                <p class="text-sm text-slate-600">Certificado Médico</p>
              </div>
              <Tag severity="danger" value="Vencida" rounded />
            </div>
          </div>
          <div
            v-for="reg in expiredQuery.data.value.aircraft_registrations"
            :key="'dar-' + reg.aircraft_id"
            class="p-3 bg-red-50 rounded-lg border border-red-200"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold text-slate-800">{{ reg.aircraft_name }}</p>
                <p class="text-sm text-slate-600">Matrícula - {{ reg.registration }}</p>
              </div>
              <Tag severity="danger" value="Vencida" rounded />
            </div>
          </div>
        </div>
        
        <div v-else class="text-center py-4 text-slate-500">
          <i class="pi pi-check-circle text-4xl text-green-500 mb-2 block"></i>
          <p>No hay alertas críticas</p>
        </div>
      </div>
      
      <template #footer>
        <div class="flex justify-between">
          <Button label="Ver Documentos" icon="pi pi-file" @click="$router.push('/documents'); showAlertsDialog = false" />
          <Button label="Cerrar" severity="secondary" outlined @click="showAlertsDialog = false" />
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { dashboardApi } from '@/api/dashboard'
import { pilotsApi } from '@/api/pilots'
import { useAuthStore } from '@/stores/auth'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import Skeleton from 'primevue/skeleton'
import Dialog from 'primevue/dialog'
import ProgressBar from 'primevue/progressbar'

const authStore = useAuthStore()
const showAlertsDialog = ref(false)

const overviewQuery = useQuery({
  queryKey: ['dashboard', 'overview'],
  queryFn: async () => {
    const response = await dashboardApi.getOverview()
    return response.data
  },
  enabled: computed(() => authStore.isAdmin),
  staleTime: 0,
  gcTime: 0,
})

const expiredQuery = useQuery({
  queryKey: ['dashboard', 'expired'],
  queryFn: async () => {
    const response = await dashboardApi.getExpiredDocuments()
    return response.data
  },
  enabled: computed(() => authStore.isAdmin),
  staleTime: 0,
  gcTime: 0,
})

const expiringQuery = useQuery({
  queryKey: ['dashboard', 'expiring'],
  queryFn: async () => {
    const response = await dashboardApi.getExpiringSoon(30)
    return response.data
  },
  enabled: computed(() => authStore.isAdmin),
  staleTime: 0,
  gcTime: 0,
})

// Pilot specific data
const pilotDataQuery = useQuery({
  queryKey: ['pilot', 'me'],
  queryFn: async () => {
    const response = await pilotsApi.getAll()
    return response.data.find(p => p.user_id === authStore.user?.id)
  },
  enabled: computed(() => authStore.isPilot),
})

const tachometerLimitsQuery = useQuery({
  queryKey: ['pilot', 'tachometer-limits', computed(() => pilotDataQuery.data.value?.id)],
  queryFn: async () => {
    if (!pilotDataQuery.data.value?.id) return null
    const response = await pilotsApi.getTachometerLimits(pilotDataQuery.data.value.id)
    return response.data
  },
  enabled: computed(() => !!pilotDataQuery.data.value?.id),
})

function calculatePercentage(usage: number, limit: number) {
  if (!limit) return 0
  return Math.min(Math.round((usage / limit) * 100), 100)
}

function getProgressClass(usage: number, limit: number) {
  const percentage = (usage / limit) * 100
  if (percentage >= 90) return 'tachometer-critical'
  if (percentage >= 75) return 'tachometer-warning'
  return 'tachometer-normal'
}
</script>

<style scoped>
:deep(.tachometer-critical .p-progressbar-value) {
  background: #ef4444;
}
:deep(.tachometer-warning .p-progressbar-value) {
  background: #f59e0b;
}
:deep(.tachometer-normal .p-progressbar-value) {
  background: #3b82f6;
}
</style>
