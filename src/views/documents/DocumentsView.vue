<template>
  <div class="p-4">
    <h1 class="text-3xl font-bold mb-6">Document Verification</h1>

    <TabView>
      <TabPanel header="Pilot Licenses">
        <Card>
          <template #content>
            <DataTable
              :value="pilots"
              :loading="pilotsQuery.isLoading.value"
              :rows="10"
              :paginator="true"
              filterDisplay="row"
            >
              <Column field="name" header="Pilot Name" sortable />
              <Column field="licenses" header="Licenses">
                <template #body="{ data }">
                  <div class="flex gap-1">
                    <Tag
                      v-for="license in data.licenses"
                      :key="license.id"
                      :value="license.aircraft_type"
                      :severity="getLicenseSeverity(license)"
                    />
                  </div>
                </template>
              </Column>
              <Column field="licenses" header="Status">
                <template #body="{ data }">
                  <div class="space-y-1">
                    <div v-for="license in data.licenses" :key="license.id" class="text-sm">
                      <span :class="getLicenseStatusClass(license)">
                        {{ license.aircraft_type }}: {{ getLicenseStatusText(license) }}
                      </span>
                    </div>
                  </div>
                </template>
              </Column>
              <Column header="Actions">
                <template #body="{ data }">
                  <Button
                    icon="pi pi-eye"
                    text
                    rounded
                    @click="viewPilotDetails(data)"
                  />
                </template>
              </Column>
            </DataTable>
          </template>
        </Card>
      </TabPanel>

      <TabPanel header="Aircraft Documents">
        <Card>
          <template #content>
            <DataTable
              :value="aircraft"
              :loading="aircraftQuery.isLoading.value"
              :rows="10"
              :paginator="true"
            >
              <Column field="name" header="Aircraft Name" sortable />
              <Column field="registration" header="Registration" sortable />
              <Column field="aircraft_type" header="Type" sortable>
                <template #body="{ data }">
                  <Tag :value="data.aircraft_type" />
                </template>
              </Column>
              <Column field="registration_status" header="Status">
                <template #body="{ data }">
                  <Tag
                    :severity="getRegistrationSeverity(data)"
                    :value="data.registration_status"
                  />
                </template>
              </Column>
              <Column field="registration_expiry_date" header="Expiry Date" sortable>
                <template #body="{ data }">
                  {{ data.registration_expiry_date ? formatDate(data.registration_expiry_date) : 'N/A' }}
                </template>
              </Column>
              <Column header="Actions">
                <template #body="{ data }">
                  <Button
                    icon="pi pi-eye"
                    text
                    rounded
                    @click="viewAircraftDetails(data)"
                  />
                </template>
              </Column>
            </DataTable>
          </template>
        </Card>
      </TabPanel>
    </TabView>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { pilotsApi } from '@/api/pilots'
import { aircraftApi } from '@/api/aircraft'
import { format } from 'date-fns'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import TabView from 'primevue/tabview'
import TabPanel from 'primevue/tabpanel'
import Tag from 'primevue/tag'
import Button from 'primevue/button'
import type { Pilot, PilotLicense } from '@/types/pilot'
import type { Aircraft } from '@/types/aircraft'

const pilotsQuery = useQuery({
  queryKey: ['pilots'],
  queryFn: async () => {
    const response = await pilotsApi.getAll()
    return response.data
  },
})

const aircraftQuery = useQuery({
  queryKey: ['aircraft'],
  queryFn: async () => {
    const response = await aircraftApi.getAll()
    return response.data
  },
})

const pilots = computed(() => pilotsQuery.data.value || [])
const aircraft = computed(() => aircraftQuery.data.value || [])

function formatDate(dateString: string) {
  return format(new Date(dateString), 'MMM dd, yyyy')
}

function getLicenseSeverity(license: PilotLicense) {
  if (license.status !== 'active') return 'danger'
  const expiryDate = new Date(license.expiry_date)
  const now = new Date()
  const daysUntilExpiry = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

  if (daysUntilExpiry < 0) return 'danger'
  if (daysUntilExpiry <= 30) return 'warn'
  return 'success'
}

function getLicenseStatusText(license: PilotLicense) {
  const expiryDate = new Date(license.expiry_date)
  const now = new Date()
  const daysUntilExpiry = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

  if (daysUntilExpiry < 0) return 'Expired'
  if (daysUntilExpiry <= 30) return `Expires in ${daysUntilExpiry} days`
  return 'Valid'
}

function getLicenseStatusClass(license: PilotLicense) {
  const severity = getLicenseSeverity(license)
  if (severity === 'danger') return 'text-red-600 font-semibold'
  if (severity === 'warn') return 'text-yellow-600 font-semibold'
  return 'text-green-600'
}

function getRegistrationSeverity(aircraft: Aircraft) {
  if (aircraft.registration_status === 'expired') return 'danger'
  if (aircraft.registration_status === 'suspended') return 'danger'
  if (aircraft.registration_status === 'pending') return 'warn'

  if (aircraft.registration_expiry_date) {
    const expiryDate = new Date(aircraft.registration_expiry_date)
    const now = new Date()
    const daysUntilExpiry = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

    if (daysUntilExpiry < 0) return 'danger'
    if (daysUntilExpiry <= 30) return 'warn'
  }

  return 'success'
}

function viewPilotDetails(pilot: Pilot) {
  console.log('View pilot:', pilot)
  // TODO: Open details dialog
}

function viewAircraftDetails(aircraft: Aircraft) {
  console.log('View aircraft:', aircraft)
  // TODO: Open details dialog
}
</script>
