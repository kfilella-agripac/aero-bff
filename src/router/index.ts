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
          meta: { requiresStaff: true },
        },
        {
          path: 'asignar-vuelos',
          name: 'asignar-vuelos',
          component: () => import('@/views/schedules/AsignarVuelosView.vue'),
          meta: { requiresStaff: true },
        },
        {
          path: 'schedules',
          name: 'schedules',
          component: () => import('@/views/schedules/SchedulesListView.vue'),
          meta: { requiresStaff: true },
        },
        {
          path: 'schedules/weekly',
          name: 'schedules-weekly',
          component: () => import('@/views/schedules/WeeklyScheduleView.vue'),
          meta: { requiresStaff: true },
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
          meta: { requiresStaff: true },
        },
        {
          path: 'fuel-controls',
          name: 'fuel-controls',
          component: () => import('@/views/fuelControls/FuelControlsListView.vue'),
          meta: { requiresStaff: true },
        },
        {
          path: 'fuel-controls/new',
          name: 'fuel-controls-new',
          component: () => import('@/views/fuelControls/FuelControlFormView.vue'),
          meta: { requiresStaff: true },
        },
        {
          path: 'fuel-controls/:id',
          name: 'fuel-controls-detail',
          component: () => import('@/views/fuelControls/FuelControlDetailView.vue'),
          meta: { requiresStaff: true },
        },
        {
          path: 'fuel-controls/:id/edit',
          name: 'fuel-controls-edit',
          component: () => import('@/views/fuelControls/FuelControlFormView.vue'),
          meta: { requiresStaff: true },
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
          meta: { requiresAdmin: true },
        },
        {
          path: 'mecanicos',
          name: 'mecanicos',
          component: () => import('@/views/mecanicos/MecanicosView.vue'),
          meta: { requiresAdmin: true },
        },
        {
          path: 'jefes-pista',
          name: 'jefes-pista',
          component: () => import('@/views/jefesPista/JefesPistaView.vue'),
          meta: { requiresAdmin: true },
        },
        {
          path: 'aircraft',
          name: 'aircraft',
          component: () => import('@/views/aircraft/AircraftView.vue'),
          meta: { requiresAdmin: true },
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
          meta: { requiresProducts: true },
        },
        {
          path: 'settings',
          name: 'settings',
          component: () => import('@/views/SettingsView.vue'),
          meta: { requiresAdmin: true },
        },
        {
          path: 'novedad-tipos',
          name: 'novedad-tipos',
          component: () => import('@/views/admin/config/NovedadTipos.vue'),
          meta: { requiresAdmin: true },
        },
        {
          path: 'novedades',
          name: 'novedades',
          component: () => import('@/views/novedades/NovedadesList.vue'),
          meta: { requiresStaff: true },
        },
        {
          path: 'novedades/nuevo',
          name: 'novedades-nuevo',
          component: () => import('@/views/novedades/NovedadesForm.vue'),
          meta: { requiresStaff: true },
        },
        {
          path: 'novedades/editar/:id',
          name: 'novedades-editar',
          component: () => import('@/views/novedades/NovedadesForm.vue'),
          meta: { requiresStaff: true },
        },
        {
          path: 'fumigation-orders',
          name: 'fumigation-orders',
          component: () => import('@/views/fumigationOrders/FumigationOrdersListView.vue'),
          meta: { requiresOrders: true },
        },
        {
          path: 'fumigation-orders/new',
          name: 'fumigation-orders-new',
          component: () => import('@/views/fumigationOrders/FumigationOrderFormView.vue'),
          meta: { requiresOrders: true },
        },
        {
          path: 'fumigation-orders/:id',
          name: 'fumigation-orders-detail',
          component: () => import('@/views/fumigationOrders/FumigationOrderDetailView.vue'),
          meta: { requiresOrders: true },
        },
        {
          path: 'fumigation-orders/:id/edit',
          name: 'fumigation-orders-edit',
          component: () => import('@/views/fumigationOrders/FumigationOrderFormView.vue'),
          meta: { requiresOrders: true },
        },
        {
          path: 'fitosanitarios',
          name: 'fitosanitarios',
          component: () => import('@/views/fitosanitarios/FitosanitariosView.vue'),
          meta: { requiresAdmin: true },
        },
        {
          path: 'reports',
          name: 'reports',
          component: () => import('@/views/reports/ReportsLayoutView.vue'),
          meta: { requiresStaff: true },
        },
        {
          path: 'reports/fitosanitarios',
          name: 'fitosanitario-activity-report',
          component: () => import('@/views/reports/FitosanitarioActivityReportView.vue'),
          meta: { requiresStaff: true },
        },
        {
          path: 'reports/tachometer-jumps',
          name: 'tachometer-jumps-report',
          component: () => import('@/views/reports/TachometerJumpsReport.vue'),
          meta: { requiresStaff: true },
        },
      ],
    },
  ],
})

// Navigation guard
router.beforeEach(async (to, _from, next) => {
  const authStore = useAuthStore()

  // Load user if authenticated but user data not loaded
  if (authStore.token && !authStore.user) {
    await authStore.checkAuth()
  }

  const isAuthenticated = authStore.isAuthenticated
  const isAdmin = authStore.isAdmin
  const isStaff = authStore.isAdmin || authStore.isJefePista

  // If going to login and already authenticated, redirect to dashboard
  if (to.path === '/login' && isAuthenticated) {
    if (isStaff || authStore.isFitosanitario) return next(authStore.homePath)
  }

  // Check if route requires authentication
  if (to.meta.requiresAuth && !isAuthenticated) {
    return next('/login')
  }

  // Fitosanitarios access orders and product management from their independent home.
  if (isAuthenticated && authStore.isFitosanitario && !to.meta.requiresOrders && !to.meta.requiresProducts) {
    return next(authStore.homePath)
  }

  if (to.meta.requiresOrders && !isStaff && !authStore.isFitosanitario) {
    return next('/login')
  }

  if (to.meta.requiresProducts && !isAdmin && !authStore.isFitosanitario) {
    return next('/login')
  }

  // Check if route requires strictly Admin role
  if (to.meta.requiresAdmin && !isAdmin) {
    return next(authStore.homePath)
  }

  // Check if route requires staff role (Admin or Jefe de Plataforma)
  if (to.meta.requiresStaff && !isStaff) {
    return next(authStore.homePath)
  }

  next()
})

export default router
