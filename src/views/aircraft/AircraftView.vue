<template>
  <div class="p-4">
    <h1 class="text-3xl font-bold mb-6">Aircraft Management</h1>

    <Card>
      <template #content>
        <DataTable
          :value="aircraftQuery.data.value || []"
          :loading="aircraftQuery.isLoading.value"
          :rows="10"
          :paginator="true"
        >
          <Column field="name" header="Name" sortable />
          <Column field="registration" header="Registration" sortable />
          <Column field="aircraft_type" header="Type" sortable>
            <template #body="{ data }">
              <Tag :value="data.aircraft_type" />
            </template>
          </Column>
          <Column field="model" header="Model" sortable />
          <Column field="registration_status" header="Status">
            <template #body="{ data }">
              <Tag :value="data.registration_status" />
            </template>
          </Column>
          <Column header="Actions">
            <template #body="{ data }">
              <Button icon="pi pi-eye" text rounded />
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { aircraftApi } from '@/api/aircraft'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Button from 'primevue/button'

const aircraftQuery = useQuery({
  queryKey: ['aircraft'],
  queryFn: async () => {
    const response = await aircraftApi.getAll()
    return response.data
  },
})
</script>
