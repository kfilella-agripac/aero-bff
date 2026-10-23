import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import type { User } from '@/types/common'

vi.mock('vue-router', async importOriginal => {
  const actual = await importOriginal<typeof import('vue-router')>()
  return { ...actual, createWebHistory: actual.createMemoryHistory }
})

vi.mock('@/api/auth', () => ({ authApi: { login: vi.fn(), logout: vi.fn(), me: vi.fn() } }))
vi.mock('@/api/apiClient', () => ({ default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() } }))

beforeEach(() => {
  const storage = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  })
  setActivePinia(createPinia())
  vi.clearAllMocks()
})

async function session(role: User['role'] | null) {
  const { useAuthStore } = await import('@/stores/auth')
  const store = useAuthStore()
  if (role) {
    store.user = { id: 7, name: 'Técnico', email: 'tecnico@example.com', role }
    store.token = 'session-token'
    localStorage.setItem('auth_token', 'session-token')
  }
  return store
}

describe('fitosanitario navigation and session isolation', () => {
  it('opens orders as home, supports refresh destinations and blocks operational/admin pages', async () => {
    await session('fitosanitario')
    const router = (await import('@/router')).default
    for (const path of ['/', '/login', '/dashboard', '/schedules/weekly', '/fitosanitarios', '/settings', '/reports/fitosanitarios']) {
      await router.push(path)
      expect(router.currentRoute.value.path).toBe('/fumigation-orders')
    }
    for (const path of ['/fumigation-orders/new', '/fumigation-orders/42', '/fumigation-orders/42/edit', '/products']) {
      await router.push(path)
      expect(router.currentRoute.value.path).toBe(path)
    }
  })

  it('requires authentication for orders and account administration', async () => {
    await session(null)
    const router = (await import('@/router')).default
    for (const path of ['/fumigation-orders', '/fumigation-orders/42', '/fitosanitarios', '/reports/fitosanitarios', '/products']) {
      await router.push(path)
      expect(router.currentRoute.value.path).toBe('/login')
    }
  })

  it('allows product management for admin and fitosanitario while preserving restrictions for other roles', async () => {
    const store = await session('admin')
    const router = (await import('@/router')).default
    for (const role of ['admin', 'fitosanitario'] as const) {
      store.user = { ...store.user!, role }
      await router.push('/login')
      await router.push('/products')
      expect(router.currentRoute.value.path).toBe('/products')
    }
    for (const role of ['jefe_pista', 'piloto', 'mecanico'] as const) {
      store.user = { ...store.user!, role }
      await router.push('/login')
      await router.push('/products')
      expect(router.currentRoute.value.path).toBe(role === 'jefe_pista' ? '/dashboard' : '/login')
    }
  })

  it('keeps account management available to administrators and orders available to jefes de pista', async () => {
    const store = await session('admin')
    const router = (await import('@/router')).default
    await router.push('/fitosanitarios')
    expect(router.currentRoute.value.path).toBe('/fitosanitarios')
    await router.push('/reports/fitosanitarios')
    expect(router.currentRoute.value.path).toBe('/reports/fitosanitarios')
    store.user = { ...store.user!, role: 'jefe_pista' }
    await router.push('/fumigation-orders')
    expect(router.currentRoute.value.path).toBe('/fumigation-orders')
    await router.push('/reports/fitosanitarios')
    expect(router.currentRoute.value.path).toBe('/reports/fitosanitarios')
    await router.push('/fitosanitarios')
    expect(router.currentRoute.value.path).toBe('/dashboard')
  })

  it('clears cached data when an account logs in and when a session is revoked', async () => {
    const store = await session(null)
    const { queryClient } = await import('@/utils/queryClient')
    const { authApi } = await import('@/api/auth')
    queryClient.setQueryData(['fumigation-orders'], [{ id: 99, created_by_user_id: 1 }])
    vi.mocked(authApi.login).mockResolvedValue({ data: {
      api_token: 'new-token', user: { id: 7, name: 'Técnico', role: 'fitosanitario' },
    } } as any)
    expect(await store.login({ email: 'tecnico@example.com', password: 'clave-segura' })).toBe(true)
    expect(queryClient.getQueryData(['fumigation-orders'])).toBeUndefined()
    expect(store.homePath).toBe('/fumigation-orders')
    queryClient.setQueryData(['fumigation-order', 42], { id: 42 })
    store.clearSession()
    expect(store.isAuthenticated).toBe(false)
    expect(store.user).toBeNull()
    expect(localStorage.getItem('auth_token')).toBeNull()
    expect(queryClient.getQueryData(['fumigation-order', 42])).toBeUndefined()
    const router = (await import('@/router')).default
    await router.push('/login')
    expect(router.currentRoute.value.path).toBe('/login')
  })
})
