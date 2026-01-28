<template>
  <div class="p-4">
    <h1 class="text-3xl font-bold mb-6">Pilots Management</h1>

    <Card>
      <template #content>
        <DataTable
          :value="pilotsQuery.data.value || []"
          :loading="pilotsQuery.isLoading.value"
          :rows="10"
          :paginator="true"
        >
          <Column field="name" header="Name" sortable />
          <Column field="user.email" header="Email" sortable />
          <Column header="Licenses">
            <template #body="{ data }">
              <div class="flex gap-1">
                <Tag
                  v-for="license in data.licenses"
                  :key="license.id"
                  :value="license.aircraft_type"
                />
              </div>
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
import { pilotsApi } from '@/api/pilots'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Button from 'primevue/button'

const pilotsQuery = useQuery({
  queryKey: ['pilots'],
  queryFn: async () => {
    const response = await pilotsApi.getAll()
    return response.data
  },
})
</script>
