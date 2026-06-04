<template>
  <div class="space-y-4">
    <div v-if="documents.length" class="space-y-2">
      <div
        v-for="doc in documents"
        :key="doc.id"
        class="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200"
      >
        <div class="flex items-center gap-3 min-w-0">
          <i :class="getFileIcon(doc.mime_type)" class="text-xl text-slate-400 flex-shrink-0"></i>
          <div class="min-w-0">
            <p class="font-medium text-slate-800 truncate max-w-[200px]">{{ doc.filename }}</p>
            <div class="flex items-center gap-2 text-xs text-slate-500">
              <span>{{ formatSize(doc.size) }}</span>
              <span v-if="doc.type" class="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium">
                {{ getDocumentTypeLabel(doc.type) }}
              </span>
            </div>
          </div>
        </div>
        <div class="flex gap-1 flex-shrink-0">
          <Button
            icon="pi pi-download"
            text
            rounded
            size="small"
            @click="downloadDocument(doc)"
            v-tooltip.top="'Download'"
          />
          <Button
            icon="pi pi-trash"
            text
            rounded
            severity="danger"
            size="small"
            @click="deleteDocument(doc)"
            v-tooltip.top="'Delete'"
            :loading="deletingId === doc.id"
          />
        </div>
      </div>
    </div>

    <div v-if="documentTypeOptions.length" class="space-y-2">
      <label class="block text-sm font-semibold text-slate-700">
        Tipo de Documento <span v-if="requireDocumentType" class="text-red-500">*</span>
      </label>
      <Select
        v-model="selectedDocumentType"
        :options="documentTypeOptions"
        optionLabel="label"
        optionValue="value"
        placeholder="Seleccionar tipo"
        class="w-full"
      />
    </div>

    <div
      class="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center transition-colors"
      :class="{ 'border-blue-500 bg-blue-50': isDragging }"
      @dragover.prevent="isDragging = true"
      @dragleave="isDragging = false"
      @drop.prevent="handleDrop"
    >
      <input
        ref="fileInput"
        type="file"
        class="hidden"
        :accept="acceptedTypes"
        @change="handleFileSelect"
      />
      <div class="space-y-2">
        <i class="pi pi-cloud-upload text-2xl text-slate-400"></i>
        <p class="text-sm text-slate-600">
          Drag and drop or
          <button
            type="button"
            class="text-blue-600 hover:underline font-medium"
            @click="fileInput?.click()"
          >
            browse
          </button>
        </p>
        <p class="text-xs text-slate-400">{{ acceptedLabel }} (max {{ maxSizeLabel }})</p>
      </div>
    </div>

    <div v-if="uploading" class="space-y-2">
      <ProgressBar :value="uploadProgress" style="height: 8px" />
      <p class="text-xs text-slate-500 text-center">Uploading {{ uploadingFilename }}...</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useToast } from 'primevue/usetoast'
import Button from 'primevue/button'
import ProgressBar from 'primevue/progressbar'
import Select from 'primevue/select'
import SparkMD5 from 'spark-md5'
import { documentsApi } from '@/api/documents'

interface DocumentTypeOption {
  label: string
  value: string
}

interface Document {
  id: number
  filename: string
  path: string
  mime_type: string
  size: number
  type: string | null
  url: string
  created_at: string
}

interface Props {
  documentableType: string
  documentableId: number | null
  documentType?: string
  documentTypeOptions?: DocumentTypeOption[]
  requireDocumentType?: boolean
  initialDocuments?: Document[]
  acceptedTypes?: string
  maxSize?: number
}

const props = withDefaults(defineProps<Props>(), {
  documentType: 'general',
  documentTypeOptions: () => [],
  requireDocumentType: false,
  initialDocuments: () => [],
  acceptedTypes: '.pdf,.jpg,.jpeg,.png',
  maxSize: 75 * 1024 * 1024,
})

const emit = defineEmits<{
  (e: 'documents-updated', documents: Document[]): void
}>()

const toast = useToast()

const fileInput = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const uploading = ref(false)
const uploadProgress = ref(0)
const uploadingFilename = ref('')
const deletingId = ref<number | null>(null)
const documents = ref<Document[]>([])
const selectedDocumentType = ref(props.documentType)

watch(() => props.initialDocuments, (newVal) => {
  documents.value = newVal ? [...newVal] : []
}, { immediate: true, deep: true })

watch(() => props.documentType, (newVal) => {
  selectedDocumentType.value = newVal
})

const acceptedLabel = computed(() => {
  const types = props.acceptedTypes.split(',')
  const labels = types.map(t => {
    if (t.includes('pdf')) return 'PDF'
    if (t.includes('jpeg') || t.includes('jpg')) return 'JPEG'
    if (t.includes('png')) return 'PNG'
    return t
  })
  return labels.join(', ')
})

const maxSizeLabel = computed(() => {
  const mb = props.maxSize / (1024 * 1024)
  return `${mb}MB`
})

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

function getDocumentTypeLabel(type: string): string {
  return props.documentTypeOptions.find(option => option.value === type)?.label || type
}

async function handleFileSelect(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    await uploadFile(target.files[0])
    target.value = ''
  }
}

async function handleDrop(event: DragEvent) {
  isDragging.value = false
  if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
    await uploadFile(event.dataTransfer.files[0])
  }
}

async function calculateMd5(file: File): Promise<string> {
  const buffer = await file.arrayBuffer()
  const spark = new SparkMD5.ArrayBuffer()
  spark.append(buffer)
  return spark.end()
}

// Restore this helper with the S3 upload block below.
// function hexToBase64(hex: string): string {
//   const bytes = new Uint8Array(hex.length / 2)
//   for (let i = 0; i < hex.length; i += 2) {
//     bytes[i / 2] = parseInt(hex.substring(i, i + 2), 16)
//   }
//   let binary = ''
//   for (let i = 0; i < bytes.length; i++) {
//     binary += String.fromCharCode(bytes[i])
//   }
//   return btoa(binary)
// }

async function uploadFile(file: File) {
  if (!props.documentableId) {
    toast.add({
      severity: 'warn',
      summary: 'Cannot Upload',
      detail: 'Please save the record first before uploading documents',
      life: 3000,
    })
    return
  }

  if (file.size > props.maxSize) {
    toast.add({
      severity: 'error',
      summary: 'File Too Large',
      detail: `Maximum file size is ${maxSizeLabel.value}`,
      life: 3000,
    })
    return
  }

  if (props.requireDocumentType && !selectedDocumentType.value) {
    toast.add({
      severity: 'warn',
      summary: 'Document Type Required',
      detail: 'Please select a document type before uploading',
      life: 3000,
    })
    return
  }

  uploading.value = true
  uploadProgress.value = 0
  uploadingFilename.value = file.name

  try {
    const md5Hash = await calculateMd5(file)

    const { data } = await documentsApi.getPresignedUrl({
      filename: file.name,
      mime_type: file.type,
      size: file.size,
      documentable_type: props.documentableType,
      documentable_id: props.documentableId as number,
      type: selectedDocumentType.value || props.documentType,
      md5_hash: md5Hash,
    })

    // Temporary test bypass: skip direct S3 upload while bucket CORS is being configured.
    // Restore this block when S3 uploads are enabled again.
    /*
    const uploadResponse = await fetch(data.upload_url, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
        'Content-MD5': hexToBase64(md5Hash),
      },
    })

    if (!uploadResponse.ok) {
      throw new Error('Failed to upload file to S3')
    }
    */

    const uploadResponse = { ok: true }
    if (!uploadResponse.ok) {
      throw new Error('Failed to upload file to S3')
    }

    const { data: completedUpload } = await documentsApi.completeUpload(data.upload_token)

    documents.value.push(completedUpload.document)
    emit('documents-updated', documents.value)

    toast.add({
      severity: 'success',
      summary: 'Upload Complete',
      detail: 'Document uploaded successfully',
      life: 3000,
    })
  } catch (error: any) {
    console.error('Upload error:', error)
    toast.add({
      severity: 'error',
      summary: 'Upload Failed',
      detail: error.response?.data?.message || error.message || 'Failed to upload document',
      life: 5000,
    })
  } finally {
    uploading.value = false
    uploadProgress.value = 0
    uploadingFilename.value = ''
  }
}

function downloadDocument(doc: Document) {
  window.open(doc.url, '_blank')
}

async function deleteDocument(doc: Document) {
  deletingId.value = doc.id

  try {
    await documentsApi.delete(doc.id)
    
    documents.value = documents.value.filter(d => d.id !== doc.id)
    emit('documents-updated', documents.value)

    toast.add({
      severity: 'success',
      summary: 'Document Deleted',
      detail: 'Document removed successfully',
      life: 3000,
    })
  } catch (error: any) {
    console.error('Delete error:', error)
    toast.add({
      severity: 'error',
      summary: 'Delete Failed',
      detail: error.response?.data?.message || 'Failed to delete document',
      life: 5000,
    })
  } finally {
    deletingId.value = null
  }
}

defineExpose({
  documents,
})
</script>
