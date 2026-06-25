import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import DashboardLayout from '@/components/layout/DashboardLayout.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/auth/LoginView.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/',
      component: DashboardLayout,
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          redirect: '/dashboard',
        },
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('@/views/dashboard/DashboardView.vue'),
        },
        {
          path: 'schedules',
          name: 'schedules',
          component: () => import('@/views/schedules/SchedulesListView.vue'),
          meta: { requiresAdmin: true },
        },
        {
          path: 'schedules/weekly',
          name: 'schedules-weekly',
          component: () => import('@/views/schedules/WeeklyScheduleView.vue'),
          meta: { requiresAdmin: true },
        },
        {
          path: 'schedules/:scheduleId/vuelos-dia',
          name: 'schedule-daily-reports',
          component: () => import('@/views/schedules/ScheduleDailyReportsView.vue'),
          meta: { requiresAdmin: true },
        },
        {
          path: 'bitacora',
          name: 'bitacora',
          component: () => import('@/views/bitacora/BitacoraView.vue'),
          meta: { requiresAdmin: true },
        },
        {
          path: 'documents',
          name: 'documents',
          component: () => import('@/views/documents/DocumentsView.vue'),
          meta: { requiresAdmin: true },
        },
        {
          path: 'pilots',
          name: 'pilots',
          component: () => import('@/views/pilots/PilotsView.vue'),
        },
        {
          path: 'aircraft',
          name: 'aircraft',
          component: () => import('@/views/aircraft/AircraftView.vue'),
        },
        {
          path: 'clientes',
          name: 'clientes',
          component: () => import('@/views/clientes/ClientesView.vue'),
          meta: { requiresAdmin: true },
        },
        {
          path: 'pistas',
          name: 'pistas',
          component: () => import('@/views/pistas/PistasView.vue'),
          meta: { requiresAdmin: true },
        },
        {
          path: 'fincas',
          name: 'fincas',
          component: () => import('@/views/fincas/FincasView.vue'),
          meta: { requiresAdmin: true },
        },
        {
          path: 'finca-sectors',
          name: 'finca-sectors',
          component: () => import('@/views/fincaSectors/FincaSectorsView.vue'),
          meta: { requiresAdmin: true },
        },
        {
          path: 'zonas',
          name: 'zonas',
          component: () => import('@/views/zonas/ZonasView.vue'),
          meta: { requiresAdmin: true },
        },
        {
          path: 'products',
          name: 'products',
          component: () => import('@/views/products/ProductsView.vue'),
          meta: { requiresAdmin: true },
        },
        {
          path: 'settings',
          name: 'settings',
          component: () => import('@/views/SettingsView.vue'),
          meta: { requiresAdmin: true },
        },
        {
          path: 'reports',
          name: 'reports',
          component: () => import('@/views/reports/ReportsLayoutView.vue'),
          meta: { requiresAdmin: true },
        },
      ],
    },
  ],
})

// Navigation guard
router.beforeEach(async (to, _from, next) => {
  const authStore = useAuthStore()

  // Load user if authenticated but user data not loaded (do this FIRST)
  if (authStore.token && !authStore.user) {
    await authStore.checkAuth()
  }

  // Check if route requires authentication
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return next('/login')
  }

  // Check if route requires admin role
  if (to.meta.requiresAdmin && !authStore.isAdmin) {
    return next('/') // Redirect to home if not admin
  }

  // If going to login and already authenticated, redirect to dashboard
  if (to.path === '/login' && authStore.isAuthenticated) {
    return next('/dashboard')
  }

  next()
})

export default router
