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
      </template>
    </Card>

    <Card class="mt-6">
      <template #title>
        <div class="flex items-center gap-2">
          <i class="pi pi-calculator text-blue-600"></i>
          <span class="text-base font-semibold text-slate-700">Cálculo de Ciclo (Ct'Disk)</span>
        </div>
      </template>
      <template #content>
        <p class="text-sm text-slate-500 mb-4">
          Factores usados para sugerir el ciclo acumulado a partir de arranques y número de vuelos.
        </p>

        <div class="rounded-lg bg-slate-50 border border-slate-200 p-3 mb-4 text-sm text-slate-700">
          {{ cycleFormula }}
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label for="abbreviated_cycle_factor" class="block text-sm font-medium text-slate-700 mb-2">
              Abbreviated Cycle Factor
            </label>
            <InputNumber
              id="abbreviated_cycle_factor"
              v-model="abbreviatedCycleFactor"
              :min="0.01"
              :minFractionDigits="0"
              :maxFractionDigits="4"
              :useGrouping="false"
              fluid
            />
          </div>
          <div>
            <label for="flight_count_factor" class="block text-sm font-medium text-slate-700 mb-2">
              Flight Count Factor
            </label>
            <InputNumber
              id="flight_count_factor"
              v-model="flightCountFactor"
              :min="0.01"
              :minFractionDigits="0"
              :maxFractionDigits="4"
              :useGrouping="false"
              fluid
            />
          </div>
        </div>

        <p class="text-xs text-slate-500 mb-4">
          El resultado se redondea al entero más cercano: desde 0.5 sube; por debajo de 0.5 baja.
        </p>

        <Button
          label="Guardar factores de ciclo"
          icon="pi pi-check"
          :loading="savingCycleFactors"
          @click="saveCycleFactors"
        />
      </template>
    </Card>

    <Card class="mt-6">
      <template #title>
        <div class="flex items-center gap-2">
          <i class="pi pi-bolt text-blue-600"></i>
          <span class="text-base font-semibold text-slate-700">Consumo de Combustible</span>
        </div>
      </template>
      <template #content>
        <p class="text-sm text-slate-500 mb-4">
          Configura los ratios de consumo estimados en galones por hora de vuelo por tipo de aeronave.
        </p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label for="thrush_rate" class="block text-sm font-medium text-slate-700 mb-2">
              Consumo Thrush (galones/hora)
            </label>
            <InputNumber
              id="thrush_rate"
              v-model="thrushRate"
              :min="0"
              :maxFractionDigits="2"
              class="w-full"
              placeholder="Ej. 58"
            />
          </div>
          <div>
            <label for="cessna_rate" class="block text-sm font-medium text-slate-700 mb-2">
              Consumo Cessna (galones/hora)
            </label>
            <InputNumber
              id="cessna_rate"
              v-model="cessnaRate"
              :min="0"
              :maxFractionDigits="2"
              class="w-full"
              placeholder="Ej. 26"
            />
          </div>
        </div>

        <div class="flex gap-3">
          <Button
            label="Guardar Ratios"
            icon="pi pi-check"
            severity="primary"
            :loading="savingFuel"
            @click="saveFuelSettings"
          />
        </div>
      </template>
    </Card>

    <Card class="mt-6">
      <template #title>
        <div class="flex items-center gap-2">
          <i class="pi pi-hashtag text-blue-600"></i>
          <span class="text-base font-semibold text-slate-700">Código de órdenes de fumigación</span>
        </div>
      </template>
      <template #content>
        <p class="text-sm text-slate-500 mb-4">
          Este será el código de la próxima orden y no puede ser menor o igual al máximo histórico.
        </p>
        <div class="max-w-sm">
          <label for="fumigation_order_next_code" class="block text-sm font-medium text-slate-700 mb-2">Próximo código</label>
          <InputNumber
            id="fumigation_order_next_code"
            v-model="fumigationOrderNextCode"
            :min="1"
            :useGrouping="false"
            fluid
            :invalid="!!fumigationCodeError"
          />
          <small v-if="fumigationCodeError" class="text-red-500 block mt-1">{{ fumigationCodeError }}</small>
        </div>
        <Button
          label="Guardar próximo código"
          icon="pi pi-check"
          class="mt-4"
          :loading="savingFumigationCode"
          @click="saveFumigationCode"
        />
      </template>
    </Card>

    <Card class="mt-6">
      <template #title>
        <div class="flex items-center gap-2">
          <i class="pi pi-hashtag text-blue-600"></i>
          <span class="text-base font-semibold text-slate-700">Código de Planificación de Vuelos</span>
        </div>
      </template>
      <template #content>
        <p class="text-sm text-slate-500 mb-4">
          Este será el número inicial para el código secuencial de los vuelos. Al actualizarse, se utilizará como la nueva base para el autoincremento.
        </p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div class="rounded-lg bg-slate-50 border border-slate-200 p-3 text-sm">
            <span class="text-slate-500 block text-xs font-semibold uppercase tracking-wider mb-1">Último número utilizado</span>
            <span class="font-bold text-slate-800 text-lg font-mono">{{ flightScheduleLastCode !== null ? flightScheduleLastCode : 'Ninguno' }}</span>
          </div>
          <div class="rounded-lg bg-blue-50 border border-blue-200 p-3 text-sm">
            <span class="text-blue-600 block text-xs font-semibold uppercase tracking-wider mb-1">Próximo código a autollenar</span>
            <span class="font-bold text-blue-900 text-lg font-mono">{{ flightScheduleNextCode !== null ? flightScheduleNextCode : '1' }}</span>
          </div>
        </div>

        <div class="max-w-sm">
          <label for="flight_schedule_next_code" class="block text-sm font-medium text-slate-700 mb-2">Número inicial / Próximo código</label>
          <InputNumber
            id="flight_schedule_next_code"
            v-model="flightScheduleNextCodeInput"
            :min="1"
            :useGrouping="false"
            fluid
            :invalid="!!flightScheduleCodeError"
          />
          <small v-if="flightScheduleCodeError" class="text-red-500 block mt-1">{{ flightScheduleCodeError }}</small>
        </div>
        <Button
          label="Actualizar número inicial"
          icon="pi pi-check"
          class="mt-4"
          :loading="savingFlightScheduleCode"
          @click="saveFlightScheduleCode"
        />
      </template>
    </Card>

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
import InputNumber from 'primevue/inputnumber'

const router = useRouter()
const authStore = useAuthStore()
const emailsText = ref('')
const saving = ref(false)
const sending = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const thrushRate = ref<number | null>(null)
const cessnaRate = ref<number | null>(null)
const savingFuel = ref(false)
const abbreviatedCycleFactor = ref<number | null>(null)
const flightCountFactor = ref<number | null>(null)
const savingCycleFactors = ref(false)
const cycleFormula = ref('')
const fumigationOrderNextCode = ref<number | null>(null)
const fumigationCodeError = ref('')
const savingFumigationCode = ref(false)

const flightScheduleNextCode = ref<number | null>(null)
const flightScheduleLastCode = ref<number | null>(null)
const flightScheduleNextCodeInput = ref<number | null>(null)
const flightScheduleCodeError = ref('')
const savingFlightScheduleCode = ref(false)

async function loadSettings() {
  if (!authStore.isAdmin) {
    router.push('/dashboard')
    return
  }
  try {
    const [res, cycleConfiguration] = await Promise.all([
      settingsApi.getAll(),
      settingsApi.getCycleFactors(),
    ])
    const emails = res.data.data?.notification_emails
    emailsText.value = Array.isArray(emails) ? emails.join('\n') : ''

    thrushRate.value = parseFloat(res.data.data?.fuel_consumption_thrush) || 58
    cessnaRate.value = parseFloat(res.data.data?.fuel_consumption_cessna) || 26
    abbreviatedCycleFactor.value = Number(cycleConfiguration.data.data.abbreviated_cycle_factor)
    flightCountFactor.value = Number(cycleConfiguration.data.data.flight_count_factor)
    cycleFormula.value = cycleConfiguration.data.data.formula
    const nextCode = Number(res.data.data?.fumigation_order_next_code)
    fumigationOrderNextCode.value = Number.isInteger(nextCode) && nextCode > 0 ? nextCode : null

    const scheduleNext = Number(res.data.data?.flight_schedule_next_code)
    flightScheduleNextCode.value = Number.isInteger(scheduleNext) && scheduleNext > 0 ? scheduleNext : 1
    flightScheduleNextCodeInput.value = flightScheduleNextCode.value
    const scheduleLast = res.data.data?.flight_schedule_last_code !== undefined && res.data.data?.flight_schedule_last_code !== null ? Number(res.data.data.flight_schedule_last_code) : null
    flightScheduleLastCode.value = Number.isInteger(scheduleLast) ? scheduleLast : null
  } catch {
    errorMessage.value = 'Error al cargar configuración'
  }
}

async function saveCycleFactors() {
  successMessage.value = ''
  errorMessage.value = ''
  if (!abbreviatedCycleFactor.value || abbreviatedCycleFactor.value <= 0 ||
      !flightCountFactor.value || flightCountFactor.value <= 0) {
    errorMessage.value = 'Los factores de ciclo deben ser mayores que cero.'
    return
  }

  savingCycleFactors.value = true
  try {
    await settingsApi.update('abbreviated_cycle_factor', abbreviatedCycleFactor.value)
    await settingsApi.update('flight_count_factor', flightCountFactor.value)
    successMessage.value = 'Factores de ciclo guardados correctamente'
  } catch (e: any) {
    errorMessage.value = e?.response?.data?.errors?.value?.[0] ?? 'Error al guardar los factores de ciclo'
  } finally {
    savingCycleFactors.value = false
  }
}

async function saveFumigationCode() {
  fumigationCodeError.value = ''
  successMessage.value = ''
  if (!fumigationOrderNextCode.value || fumigationOrderNextCode.value < 1) {
    fumigationCodeError.value = 'Ingresa un entero positivo.'
    return
  }
  savingFumigationCode.value = true
  try {
    await settingsApi.update('fumigation_order_next_code', fumigationOrderNextCode.value)
    successMessage.value = 'Próximo código de orden actualizado correctamente'
  } catch (e: any) {
    fumigationCodeError.value = e?.response?.data?.errors?.value?.[0] || e?.response?.data?.message || 'No se pudo actualizar el código.'
  } finally {
    savingFumigationCode.value = false
  }
}

async function saveFlightScheduleCode() {
  flightScheduleCodeError.value = ''
  successMessage.value = ''
  if (!flightScheduleNextCodeInput.value || flightScheduleNextCodeInput.value < 1) {
    flightScheduleCodeError.value = 'Ingresa un entero positivo mayor o igual a 1.'
    return
  }
  savingFlightScheduleCode.value = true
  try {
    const res = await settingsApi.update('flight_schedule_next_code', flightScheduleNextCodeInput.value)
    flightScheduleNextCode.value = res.data.data.value
    if (res.data.data.last_code !== undefined) {
      flightScheduleLastCode.value = res.data.data.last_code
    }
    successMessage.value = 'Número inicial para planificaciones de vuelo actualizado correctamente'
  } catch (e: any) {
    flightScheduleCodeError.value = e?.response?.data?.errors?.value?.[0] || e?.response?.data?.message || 'No se pudo actualizar el número inicial.'
  } finally {
    savingFlightScheduleCode.value = false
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

async function saveFuelSettings() {
  savingFuel.value = true
  successMessage.value = ''
  errorMessage.value = ''
  try {
    const thrush = thrushRate.value !== null ? thrushRate.value.toString() : '58'
    const cessna = cessnaRate.value !== null ? cessnaRate.value.toString() : '26'

    await settingsApi.update('fuel_consumption_thrush', thrush)
    await settingsApi.update('fuel_consumption_cessna', cessna)
    successMessage.value = 'Ratios de consumo de combustible guardados correctamente'
  } catch (e: any) {
    errorMessage.value = e?.response?.data?.error?.message ?? 'Error al guardar configuración de combustible'
  } finally {
    savingFuel.value = false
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
