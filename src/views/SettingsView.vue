<template>
  <div class="settings-view p-6 max-w-3xl mx-auto">
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-slate-800">Configuración</h1>
      <p class="text-sm text-slate-500 mt-1">Administra las preferencias del sistema</p>
    </div>

    <Card>
      <template #title>
        <div class="flex items-center gap-2">
          <i class="pi pi-envelope text-blue-600"></i>
          <span class="text-base font-semibold text-slate-700">Notificaciones Semanales</span>
        </div>
      </template>
      <template #content>
        <p class="text-sm text-slate-500 mb-4">
          Cada lunes se enviará un reporte de planificación a los correos configurados.
          Ingresa una dirección de correo por línea.
        </p>

        <div class="mb-4">
          <label class="block text-sm font-medium text-slate-700 mb-2">
            Lista de destinatarios
          </label>
          <Textarea
            v-model="emailsText"
            :autoResize="true"
            rows="5"
            class="w-full font-mono text-sm"
            placeholder="admin@agripac.com.ec&#10;supervisor@agripac.com.ec"
          />
          <small class="text-slate-400">Un correo por línea. Los cambios se guardan automáticamente.</small>
        </div>

        <div class="flex gap-3">
          <Button
            label="Guardar"
            icon="pi pi-check"
            severity="primary"
            :loading="saving"
            @click="saveSettings"
          />
          <Button
            label="Enviar reporte ahora"
            icon="pi pi-send"
            severity="secondary"
            outlined
            :loading="sending"
            @click="sendNow"
          />
        </div>

        <Message
          v-if="successMessage"
          severity="success"
          :closable="true"
          class="mt-4"
          @close="successMessage = ''"
        >
          {{ successMessage }}
        </Message>

        <Message
          v-if="errorMessage"
          severity="error"
          :closable="true"
          class="mt-4"
          @close="errorMessage = ''"
        >
          {{ errorMessage }}
        </Message>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { settingsApi } from '@/api/settings'
import { reportsApi } from '@/api/reports'
import Card from 'primevue/card'
import Textarea from 'primevue/textarea'
import Button from 'primevue/button'
import Message from 'primevue/message'

const router = useRouter()
const authStore = useAuthStore()
const emailsText = ref('')
const saving = ref(false)
const sending = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

async function loadSettings() {
  if (!authStore.isAdmin) {
    router.push('/dashboard')
    return
  }
  try {
    const res = await settingsApi.getAll()
    const emails = res.data.data?.notification_emails
    emailsText.value = Array.isArray(emails) ? emails.join('\n') : ''
  } catch {
    errorMessage.value = 'Error al cargar configuración'
  }
}

async function saveSettings() {
  saving.value = true
  successMessage.value = ''
  errorMessage.value = ''
  try {
    const emails = emailsText.value
      .split('\n')
      .map(e => e.trim())
      .filter(e => e.length > 0)

    await settingsApi.update('notification_emails', emails)
    successMessage.value = 'Destinatarios guardados correctamente'
  } catch (e: any) {
    errorMessage.value = e?.response?.data?.error?.message ?? 'Error al guardar'
  } finally {
    saving.value = false
  }
}

async function sendNow() {
  sending.value = true
  successMessage.value = ''
  errorMessage.value = ''
  try {
    const res = await reportsApi.sendWeeklyReport()
    const data = res.data.data
    successMessage.value = `Reporte enviado a ${data.sent} de ${data.total} destinatarios`
  } catch (e: any) {
    errorMessage.value = e?.response?.data?.error?.message ?? 'Error al enviar reporte'
  } finally {
    sending.value = false
  }
}

onMounted(loadSettings)
</script>

<style scoped>
.settings-view {
  min-height: 100%;
}
</style>
