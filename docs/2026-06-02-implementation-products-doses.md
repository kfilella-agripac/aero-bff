# Resumen de Implementación: Productos y Dosis en Flight Schedules

## Cambios Realizados

### 1. Definición de Tipos (`src/types/`)
- **`product.ts`**: Creada la interfaz `Product` para representar el catálogo de productos.
- **`schedule.ts`**: 
  - Añadida interfaz `FlightScheduleProduct` con datos de tabla pivot (`dose`, `hectares`, `quantity`).
  - Actualizadas las interfaces `FlightSchedule`, `CreateScheduleDto` y `UpdateScheduleDto` para incluir el arreglo de productos.
  - Creada interfaz `ScheduleProductDto` para el envío de datos al backend.

### 2. Integración de API (`src/api/`)
- **`products.ts`**: Nuevo servicio para obtener el catálogo de productos desde el backend (`GET /products`).

### 3. Componente `CreateScheduleDialog.vue`
- **Lógica de Datos**:
  - Implementada la consulta `productsQuery` para cargar el catálogo.
  - Añadida lógica para gestionar una lista dinámica de productos en el formulario (`addProduct`, `removeProduct`).
  - Implementado el cálculo automático de `quantity` basado en `dose * hectares`.
- **Interfaz de Usuario (UI)**:
  - Añadida sección **"Productos y Dosis (Opcional)"** en los formularios de creación y edición.
  - Implementada una lista de productos con:
    - Selector de producto (catálogo).
    - Campo numérico para la Dosis (con precisión de hasta 6 decimales).
    - Campo numérico para las Hectáreas.
    - Campo de solo lectura para el Total calculado.
    - Botón para eliminar productos.
- **Persistencia**:
  - Actualizada la función `handleSubmit` para incluir el arreglo de productos mapeados en el payload.
  - Actualizada la carga de datos en modo edición (`populateFormForEdit`) para mostrar los productos previamente guardados.
  - Actualizada la limpieza del formulario (`resetForm`) para vaciar la lista de productos.

## Verificación Sugerida
1. Abrir el diálogo de "Crear Horario de Vuelo".
2. Verificar que aparece la nueva sección de productos debajo de las notas.
3. Añadir varios productos y comprobar que el total se calcula correctamente.
4. Guardar el vuelo y verificar en la red que el payload contiene el campo `products`.
5. Editar un vuelo existente con productos y verificar que se cargan correctamente en la lista.
