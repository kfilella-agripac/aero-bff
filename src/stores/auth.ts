import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { queryClient } from '@/utils/queryClient'
import { authApi } from '@/api/auth'
import type { User } from '@/types/common'
import type { LoginRequest } from '@/types/api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('auth_token'))
  const loading = ref(false)
  const error = ref<string | null>(null)

  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')
  const isJefePista = computed(() => user.value?.role === 'jefe_pista')
  const isFitosanitario = computed(() => user.value?.role === 'fitosanitario')
  const homePath = computed(() => isFitosanitario.value ? '/fumigation-orders' : '/dashboard')
  const isPilot = computed(() => user.value?.role === 'piloto')
  const isMechanic = computed(() => user.value?.role === 'mecanico')

  const canApprove = computed(() => isAdmin.value)
  const canManageSettings = computed(() => isAdmin.value)

  async function login(credentials: LoginRequest) {
    loading.value = true
    error.value = null
    try {
      const response = await authApi.login(credentials)
      queryClient.clear()
      token.value = response.data.api_token
      user.value = response.data.user
      localStorage.setItem('auth_token', response.data.api_token)
      return true
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Login failed'
      return false
    } finally {
      loading.value = false
    }
  }

  function clearSession() {
    queryClient.clear()
    token.value = null
    user.value = null
    localStorage.removeItem('auth_token')
  }

  async function logout() {
    try {
      await authApi.logout()
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      clearSession()
      import('@/router').then((routerModule) => {
        routerModule.default.push('/login')
      })
    }
  }

  async function fetchUser() {
    if (!token.value) return

    try {
      const response = await authApi.me()
      user.value = response.data.user
    } catch (err) {
      console.error('Fetch user error:', err)
      logout()
    }
  }

  async function checkAuth() {
    if (token.value && !user.value) {
      await fetchUser()
    }
  }

  return {
    user,
    token,
    loading,
    error,
    isAuthenticated,
    isAdmin,
    isJefePista,
    isFitosanitario,
    homePath,
    isPilot,
    isMechanic,
    canApprove,
    canManageSettings,
    login,
    clearSession,
    logout,
    fetchUser,
    checkAuth,
  }
})
