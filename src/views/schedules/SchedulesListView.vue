<template>
  <div class="p-4">
    <h1 class="text-3xl font-bold mb-6">Flight Schedules</h1>

    <Card>
      <template #content>
        <p class="text-gray-600">Flight schedules list view - Implementation pending</p>
        <Button
          label="Go to Weekly View"
          icon="pi pi-calendar"
          @click="$router.push('/schedules/weekly')"
          class="mt-4"
        />
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import Card from 'primevue/card'
import Button from 'primevue/button'
</script>
