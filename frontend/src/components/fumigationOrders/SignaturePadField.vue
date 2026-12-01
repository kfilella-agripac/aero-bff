<template>
  <div>
    <div v-if="existingUrl && !removed && !hasDrawing" class="mb-3 rounded-lg border border-slate-200 bg-white p-3">
      <p class="mb-2 text-xs font-semibold uppercase text-slate-500">Firma actual</p>
      <img :src="existingUrl" alt="Firma fitosanitaria" class="max-h-32 max-w-full" />
    </div>
    <div class="overflow-hidden rounded-lg border border-slate-300 bg-white">
      <canvas ref="canvas" class="h-48 w-full touch-none"></canvas>
    </div>
    <div class="mt-2 flex flex-wrap gap-2">
      <Button label="Limpiar trazo" icon="pi pi-eraser" severity="secondary" outlined size="small" @click="clearDrawing" />
      <Button
        v-if="existingUrl && !removed"
        label="Eliminar firma actual"
        icon="pi pi-trash"
        severity="danger"
        text
        size="small"
        @click="removeExisting"
      />
      <Button v-if="removed" label="Conservar firma actual" icon="pi pi-undo" text size="small" @click="restoreExisting" />
    </div>
    <small class="mt-1 block text-slate-500">Firma opcional en PNG, máximo 2 MB.</small>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import SignaturePad from 'signature_pad'
import Button from 'primevue/button'

defineProps<{ existingUrl?: string | null }>()
const emit = defineEmits<{
  change: [value: string | undefined]
  remove: [value: boolean]
}>()

const canvas = ref<HTMLCanvasElement | null>(null)
const removed = ref(false)
const hasDrawing = ref(false)
let pad: SignaturePad | null = null

function resizeCanvas() {
  if (!canvas.value) return
  const ratio = Math.max(window.devicePixelRatio || 1, 1)
  canvas.value.width = canvas.value.offsetWidth * ratio
  canvas.value.height = canvas.value.offsetHeight * ratio
  canvas.value.getContext('2d')?.scale(ratio, ratio)
  pad?.clear()
  hasDrawing.value = false
  emit('change', undefined)
}

function emitDrawing() {
  if (!pad || pad.isEmpty()) {
    hasDrawing.value = false
    emit('change', undefined)
    return
  }
  hasDrawing.value = true
  removed.value = false
  emit('remove', false)
  emit('change', pad.toDataURL('image/png'))
}

function clearDrawing() {
  pad?.clear()
  hasDrawing.value = false
  emit('change', undefined)
}

function removeExisting() {
  clearDrawing()
  removed.value = true
  emit('remove', true)
}

function restoreExisting() {
  removed.value = false
  emit('remove', false)
}

onMounted(async () => {
  await nextTick()
  if (!canvas.value) return
  pad = new SignaturePad(canvas.value, { minWidth: 0.8, maxWidth: 2.2 })
  pad.addEventListener('endStroke', emitDrawing)
  resizeCanvas()
})

onBeforeUnmount(() => {
  pad?.removeEventListener('endStroke', emitDrawing)
})
</script>
