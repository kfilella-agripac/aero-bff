<template>
  <Dialog
    v-model:visible="isVisible"
    header="Revisar Solicitud de Desbloqueo"
    modal
    :style="{ width: '600px' }"
    :closable="!loading"
  >
    <div v-if="request" class="flex flex-col gap-4 text-slate-900">
      <!-- Request Details -->
      <div class="bg-slate-100 rounded-xl p-5 border border-slate-300">
        <div class="flex flex-col gap-4 text-sm">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <span class="text-slate-600 font-bold uppercase text-xs">Solicitado por:</span>
              <p class="font-bold text-base text-slate-900">{{ request.requested_by?.name || 'Usuario desconocido' }}</p>
            </div>
            <div>
              <span class="text-slate-600 font-bold uppercase text-xs">Fecha de solicitud:</span>
              <p class="font-bold text-slate-800">{{ formatDateTime(request.created_at) }}</p>
            </div>
          </div>
          
          <div>
            <span class="text-slate-600 font-bold uppercase text-xs">Justificación del cambio:</span>
            <div class="p-4 bg-white border-2 border-amber-200 rounded-lg italic mt-1.5 text-slate-900 leading-relaxed shadow-sm">
              "{{ request.justification }}"
            </div>
          </div>

          <div>
            <span class="text-slate-700 font-bold mb-2 block uppercase tracking-tight text-xs">Vuelos afectados para desbloqueo:</span>
            <div class="mt-1">
              <div v-if="!request.specific_flight_ids || request.specific_flight_ids.length === 0" class="flex items-center gap-3 p-4 bg-blue-600 text-white rounded-xl shadow-md">
                <i class="pi pi-globe text-2xl"></i>
                <span class="font-black uppercase tracking-widest text-sm">Toda la planificación semanal</span>
              </div>
              <div v-else class="flex flex-col gap-2.5">
                <div 
                  v-for="id in request.specific_flight_ids" 
                  :key="id" 
                  class="flex items-center justify-between p-3 bg-white border-2 border-slate-300 rounded-xl cursor-pointer hover:border-blue-500 hover:shadow-md transition-all group"
                  @click="$emit('view-flight', id)"
                >
                  <div class="flex items-center gap-4">
                    <div class="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center border border-blue-200">
                      <i class="pi pi-calendar text-blue-600 text-lg"></i>
                    </div>
                    <div>
                      <span class="text-sm font-black text-slate-900 uppercase">{{ getFlightInfo(id) }}</span>
                      <p class="text-xs text-slate-600 font-medium">Haga clic para ver el plan de vuelo completo</p>
                    </div>
                  </div>
                  <i class="pi pi-external-link text-sm text-slate-400 group-hover:text-blue-500 group-hover:scale-110 transition-transform"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Evidence Documents -->
      <div v-if="request.documents && request.documents.length > 0" class="flex flex-col gap-3">
        <label class="font-black text-sm text-slate-800 uppercase tracking-wide px-1">Evidencia Documental Adjunta:</label>
        <div class="grid grid-cols-1 gap-3">
          <div 
            v-for="doc in request.documents" 
            :key="doc.id" 
            class="flex items-center justify-between p-3 bg-white border-2 border-slate-300 rounded-xl shadow-sm hover:shadow-md transition-shadow group"
          >
            <div class="flex items-center gap-4 overflow-hidden">
              <div class="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center border border-slate-200">
                <i :class="getFileIcon(doc.mime_type)" class="text-xl"></i>
              </div>
              <div class="flex flex-col overflow-hidden">
                <span class="text-sm font-bold text-slate-900 truncate">{{ doc.filename }}</span>
                <span class="text-xs text-slate-600 font-bold uppercase">{{ formatSize(doc.size) }}</span>
              </div>
            </div>
            <Button 
              icon="pi pi-download" 
              severity="secondary"
              outlined
              rounded 
              @click="downloadDocument(doc)" 
              v-tooltip.left="'Descargar Archivo'"
              class="group-hover:bg-blue-50 group-hover:text-blue-600 group-hover:border-blue-300 transition-colors"
            />
          </div>
        </div>
      </div>
      <div v-else class="text-sm text-slate-500 italic p-6 text-center border-2 border-dashed border-slate-300 rounded-xl bg-slate-50">
        <i class="pi pi-file-excel text-3xl mb-2 block text-slate-400"></i>
        No se adjuntaron documentos de evidencia en esta solicitud.
      </div>

      <Divider class="border-slate-300" />

      <!-- Admin Notes -->
      <div class="flex flex-col gap-2">
        <label for="admin_notes" class="font-black text-sm text-slate-800 uppercase tracking-wide">Notas del Administrador (Opcional)</label>
        <Textarea
          id="admin_notes"
          v-model="adminNotes"
          rows="3"
          placeholder="Escriba el motivo de la aprobación o rechazo..."
          class="w-full border-2 border-slate-300 text-slate-900 font-medium"
        />
      </div>

      <!-- Error Message -->
      <Message v-if="error" severity="error" :closable="false">
        {{ error }}
      </Message>
    </div>

    <template #footer>
      <div class="flex justify-between w-full">
        <Button
          label="Cerrar"
          icon="pi pi-times"
          text
          @click="handleCancel"
          :disabled="loading"
        />
        <div class="flex gap-2">
          <Button
            label="Rechazar"
            icon="pi pi-ban"
            severity="danger"
            @click="handleResolve('rejected')"
            :loading="loading && statusToSet === 'rejected'"
            :disabled="loading && statusToSet === 'approved'"
          />
          <Button
            label="Aprobar Desbloqueo"
            icon="pi pi-check"
            severity="success"
            @click="handleResolve('approved')"
            :loading="loading && statusToSet === 'approved'"
            :disabled="loading && statusToSet === 'rejected'"
          />
        </div>
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { schedulesApi } from '@/api/schedules'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import Message from 'primevue/message'
import Textarea from 'primevue/textarea'
import Divider from 'primevue/divider'
import type { WeeklyUnlockRequest } from '@/types/schedule'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

const props = defineProps<{
  visible: boolean
  request: WeeklyUnlockRequest | null
  schedules?: any[]
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  resolved: []
  'view-flight': [id: number]
}>()

const queryClient = useQueryClient()

const isVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
})

const getFlightInfo = (id: number) => {
  if (!props.schedules) return `ID: ${id}`
  const flight = props.schedules.find(s => s.id === id)
  if (!flight) return `ID: ${id} (No encontrado)`
  const dateStr = format(new Date(flight.scheduled_date), 'dd/MM')
  return `${dateStr} - ${flight.piloto?.name} (${flight.aeronave?.name})`
}

const adminNotes = ref('')
const error = ref<string | null>(null)
const loading = ref(false)
const statusToSet = ref<'approved' | 'rejected' | null>(null)

// Reset form when dialog opens
watch(
  () => props.visible,
  (visible) => {
    if (visible) {
      adminNotes.value = ''
      error.value = null
      statusToSet.value = null
    }
  }
)

const resolveMutation = useMutation({
  mutationFn: (data: any) => schedulesApi.resolveUnlockRequest(props.request!.id, data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['schedules'] })
    emit('resolved')
    emit('update:visible', false)
  },
  onError: (err: any) => {
    error.value = err.response?.data?.message || 'Error al procesar la solicitud'
  },
})

function handleResolve(status: 'approved' | 'rejected') {
  if (!props.request) return
  
  loading.value = true
  statusToSet.value = status
  error.value = null

  resolveMutation.mutate({
    status,
    admin_notes: adminNotes.value,
  }, {
    onSettled: () => {
      loading.value = false
    },
  })
}

function handleCancel() {
  emit('update:visible', false)
}

function downloadDocument(doc: any) {
  // Logic to download document using pre-signed URL
  window.open(doc.url, '_blank')
}

function getFileIcon(mimeType: string): string {
  if (mimeType === 'application/pdf') return 'pi pi-file-pdf text-red-500'
  if (mimeType.startsWith('image/')) return 'pi pi-image text-blue-500'
  return 'pi pi-file text-slate-400'
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function formatDateTime(dateString: string): string {
  return format(new Date(dateString), "dd/MM/yyyy HH:mm", { locale: es })
}
</script>
