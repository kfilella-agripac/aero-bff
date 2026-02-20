<template>
  <div class="p-4">
    <h1 class="text-3xl font-bold mb-6">Horarios de Vuelo</h1>

    <Card>
      <template #content>
        <p class="text-gray-600">Vista de lista de horarios de vuelo - Implementación pendiente</p>
        <Button
          label="Ir a Vista Semanal"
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
