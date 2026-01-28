<template>
  <div class="p-6">
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-slate-800">Dashboard</h1>
      <p class="text-slate-600 mt-1">Overview of your flight operations</p>
    </div>

    <!-- Statistics Cards -->
    <div v-if="overviewQuery.data.value" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div class="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-shadow duration-200">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-slate-600 text-sm font-medium mb-1">Total Pilots</p>
            <p class="text-3xl font-bold text-slate-800">{{ overviewQuery.data.value.total_pilots }}</p>
          </div>
          <div class="w-14 h-14 bg-blue-100 rounded-lg flex items-center justify-center">
            <i class="pi pi-users text-2xl text-blue-600"></i>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-shadow duration-200">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-slate-600 text-sm font-medium mb-1">Total Aircraft</p>
            <p class="text-3xl font-bold text-slate-800">{{ overviewQuery.data.value.total_aircraft }}</p>
          </div>
          <div class="w-14 h-14 bg-green-100 rounded-lg flex items-center justify-center">
            <i class="pi pi-send text-2xl text-green-600"></i>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-shadow duration-200">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-slate-600 text-sm font-medium mb-1">Flights This Week</p>
            <p class="text-3xl font-bold text-slate-800">{{ overviewQuery.data.value.flights_this_week }}</p>
          </div>
          <div class="w-14 h-14 bg-purple-100 rounded-lg flex items-center justify-center">
            <i class="pi pi-calendar text-2xl text-purple-600"></i>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-shadow duration-200">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-slate-600 text-sm font-medium mb-1">Critical Alerts</p>
            <p class="text-3xl font-bold text-red-600">{{ overviewQuery.data.value.critical_alerts }}</p>
          </div>
          <div class="w-14 h-14 bg-red-100 rounded-lg flex items-center justify-center">
            <i class="pi pi-exclamation-triangle text-2xl text-red-600"></i>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="overviewQuery.isLoading.value" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <Skeleton v-for="i in 4" :key="i" height="120px" />
    </div>

    <!-- Document Alerts -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      <!-- Expired Documents -->
      <div class="bg-white rounded-xl border border-slate-200 p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-slate-800">Expired Documents</h2>
          <Tag severity="danger" :value="expiredQuery.data.value?.total_expired || 0" rounded />
        </div>
        <div v-if="expiredQuery.data.value && expiredQuery.data.value.total_expired > 0" class="space-y-3">
          <div
            v-for="license in expiredQuery.data.value.pilot_licenses"
            :key="'pl-' + license.pilot_id + '-' + license.license_number"
            class="p-4 bg-red-50 rounded-lg border border-red-200 hover:shadow-sm transition-shadow"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold text-slate-800">{{ license.pilot_name }}</p>
                <p class="text-sm text-slate-600">{{ license.aircraft_type }} License - {{ license.license_number }}</p>
              </div>
              <Tag severity="danger" value="Expired" rounded />
            </div>
          </div>
          <div
            v-for="reg in expiredQuery.data.value.aircraft_registrations"
            :key="'ar-' + reg.aircraft_id"
            class="p-4 bg-red-50 rounded-lg border border-red-200 hover:shadow-sm transition-shadow"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold text-slate-800">{{ reg.aircraft_name }}</p>
                <p class="text-sm text-slate-600">Registration - {{ reg.registration }}</p>
              </div>
              <Tag severity="danger" value="Expired" rounded />
            </div>
          </div>
        </div>
        <div v-else-if="expiredQuery.data.value" class="text-center py-8 text-slate-500">
          <i class="pi pi-check-circle text-5xl text-green-500 mb-3 block"></i>
          <p class="font-medium">No expired documents</p>
        </div>
        <div v-else-if="expiredQuery.isLoading.value" class="space-y-3">
          <Skeleton height="80px" borderRadius="12px" />
          <Skeleton height="80px" borderRadius="12px" />
        </div>
      </div>

      <!-- Expiring Soon -->
      <div class="bg-white rounded-xl border border-slate-200 p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-slate-800">Expiring Soon (30 days)</h2>
          <Tag severity="warn" :value="expiringQuery.data.value?.total_expiring || 0" rounded />
        </div>
        <div v-if="expiringQuery.data.value && expiringQuery.data.value.total_expiring > 0" class="space-y-3">
          <div
            v-for="license in expiringQuery.data.value.pilot_licenses"
            :key="'pl-' + license.pilot_id + '-' + license.license_number"
            class="p-4 bg-amber-50 rounded-lg border border-amber-200 hover:shadow-sm transition-shadow"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold text-slate-800">{{ license.pilot_name }}</p>
                <p class="text-sm text-slate-600">{{ license.aircraft_type }} License</p>
              </div>
              <Tag severity="warn" :value="`${license.days_until_expiry} days`" rounded />
            </div>
          </div>
          <div
            v-for="reg in expiringQuery.data.value.aircraft_registrations"
            :key="'ar-' + reg.aircraft_id"
            class="p-4 bg-amber-50 rounded-lg border border-amber-200 hover:shadow-sm transition-shadow"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold text-slate-800">{{ reg.aircraft_name }}</p>
                <p class="text-sm text-slate-600">Registration</p>
              </div>
              <Tag severity="warn" :value="`${reg.days_until_expiry} days`" rounded />
            </div>
          </div>
        </div>
        <div v-else-if="expiringQuery.data.value" class="text-center py-8 text-slate-500">
          <i class="pi pi-check-circle text-5xl text-green-500 mb-3 block"></i>
          <p class="font-medium">No documents expiring soon</p>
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
        @click="$router.push('/schedules/weekly')"
        class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all duration-200 hover:shadow-lg"
      >
        <i class="pi pi-calendar text-xl"></i>
        <span>View Weekly Schedule</span>
      </button>
      <button
        @click="$router.push('/documents')"
        class="bg-slate-600 hover:bg-slate-700 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all duration-200 hover:shadow-lg"
      >
        <i class="pi pi-file text-xl"></i>
        <span>View All Documents</span>
      </button>
      <button
        @click="$router.push('/pilots')"
        class="bg-slate-600 hover:bg-slate-700 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all duration-200 hover:shadow-lg"
      >
        <i class="pi pi-users text-xl"></i>
        <span>Manage Pilots</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { dashboardApi } from '@/api/dashboard'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import Skeleton from 'primevue/skeleton'

const overviewQuery = useQuery({
  queryKey: ['dashboard', 'overview'],
  queryFn: async () => {
    const response = await dashboardApi.getOverview()
    return response.data
  },
})

const expiredQuery = useQuery({
  queryKey: ['dashboard', 'expired'],
  queryFn: async () => {
    const response = await dashboardApi.getExpiredDocuments()
    return response.data
  },
})

const expiringQuery = useQuery({
  queryKey: ['dashboard', 'expiring'],
  queryFn: async () => {
    const response = await dashboardApi.getExpiringSoon(30)
    return response.data
  },
})
</script>
