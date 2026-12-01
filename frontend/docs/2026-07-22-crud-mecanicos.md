# Documentación: Módulo CRUD para Gestión de Mecánicos

**Fecha:** 22 de Julio de 2026  
**Componente:** AERO-FRONT (Vue 3 + PrimeVue)

---

## 1. Resumen de Funcionalidades

Se incorporó la interfaz completa para que los administradores gestionen el equipo de mecánicos en la plataforma.

### Componentes Creados / Modificados
1. **API Client (`src/api/mecanico.ts`)**:
   - Funciones API: `getAll`, `getById`, `create`, `update`, `delete`.
   - Soporte para creación de usuario con contraseña y actualización de datos personales.

2. **Vista Principal (`src/views/mecanicos/MecanicosView.vue`)**:
   - Tabla interactiva PrimeVue `<DataTable>` paginada.
   - Diálogo modal interactivo para creación y edición de mecánicos.
   - Diálogo de confirmación para eliminación con borrado en cascada.
   - Notificaciones Toast para retroalimentación en tiempo real.

3. **Ruta y Navegación (`src/router/index.ts` y `DashboardLayout.vue`)**:
   - Ruta protegida `/mecanicos` (`requiresAdmin: true`).
   - Opción **"Mecánicos"** agregada a la barra lateral del Dashboard bajo el grupo *Gestión de Base*.

---

## 2. Validación de Compilación

- Ejecutado `npm run build` obteniendo bundle de producción sin advertencias ni errores TypeScript.
