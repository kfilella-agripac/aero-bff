import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUIStore = defineStore('ui', () => {
  const sidebarVisible = ref(true)
  const pageTitle = ref('')
  const breadcrumbs = ref<{ label: string; to?: string }[]>([])

  function toggleSidebar() {
    sidebarVisible.value = !sidebarVisible.value
  }

  function setPageTitle(title: string) {
    pageTitle.value = title
    document.title = `${title} - Aero Agripac`
  }

  function setBreadcrumbs(items: { label: string; to?: string }[]) {
    breadcrumbs.value = items
  }

  return {
    sidebarVisible,
    pageTitle,
    breadcrumbs,
    toggleSidebar,
    setPageTitle,
    setBreadcrumbs,
  }
})
