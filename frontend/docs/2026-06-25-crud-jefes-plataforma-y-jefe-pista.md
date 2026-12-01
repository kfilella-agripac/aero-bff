# CRUDs de Jefe de Plataforma y Jefe de Pista - 25 de Junio de 2026 - Frontend

## Objetivo
Agregar las interfaces de usuario, formularios de diálogo interactivos, enlaces en la barra lateral y rutas protegidas de Vue Router para que el Administrador pueda gestionar a los **Jefes de Plataforma** y **Jefes de Pista**.

## Cambios Realizados

### 1. Servicios API
*   **[jefePlataforma.ts](file:///home/kfilella/workspace/aero/aero-front/src/api/jefePlataforma.ts):** Mapeo de llamadas HTTP (`GET`, `POST`, `PUT`, `DELETE`) hacia `/api/jefes-plataforma`.
*   **[jefePista.ts](file:///home/kfilella/workspace/aero/aero-front/src/api/jefePista.ts):** Mapeo de llamadas HTTP (`GET`, `POST`, `PUT`, `DELETE`) hacia `/api/jefes-pista`.

### 2. Vistas del Panel de Administración
*   **[JefesPlataformaView.vue](file:///home/kfilella/workspace/aero/aero-front/src/views/jefesPlataforma/JefesPlataformaView.vue):**
    *   Muestra un listado de los jefes de plataforma registrados usando PrimeVue `DataTable`.
    *   Formulario para crear y editar, validando en tiempo real que los campos sean provistos, el correo tenga formato correcto y la contraseña sea de mínimo 6 caracteres.
*   **[JefesPistaView.vue](file:///home/kfilella/workspace/aero/aero-front/src/views/jefesPista/JefesPistaView.vue):**
    *   Muestra el listado de jefes de pista indicando la pista asignada.
    *   Incluye un Dropdown para seleccionar obligatoriamente la pista del usuario. Las pistas son cargadas dinámicamente de la base de datos de pistas activas.

### 3. Navegación
*   **[index.ts](file:///home/kfilella/workspace/aero/aero-front/src/router/index.ts):** Registradas las nuevas rutas de navegación `/jefes-plataforma` y `/jefes-pista` protegidas estrictamente para el rol de Admin (`requiresAdmin: true`).
*   **[DashboardLayout.vue](file:///home/kfilella/workspace/aero/aero-front/src/components/layout/DashboardLayout.vue):** Agregados los accesos directos de navegación en la barra lateral debajo del menú "Pilotos".
