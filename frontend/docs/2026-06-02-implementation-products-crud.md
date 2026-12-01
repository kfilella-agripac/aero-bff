# Resumen de Implementación: Gestión CRUD de Productos

## Cambios Realizados

### 1. Definición de Tipos (`src/types/product.ts`)
- Añadidas las interfaces `CreateProductDto` y `UpdateProductDto`.
- Actualizada la interfaz `Product` para incluir el campo `deleted_at` para soporte de Soft Delete.

### 2. Actualización de API (`src/api/products.ts`)
- Implementados los métodos para el CRUD completo:
  - `create(data)`: POST `/products`
  - `update(id, data)`: PUT `/products/{id}`
  - `delete(id)`: DELETE `/products/{id}`
  - `restore(id)`: POST `/products/{id}/restore`

### 3. Nueva Vista de Gestión (`src/views/products/ProductsView.vue`)
- Creada una nueva vista administrativa que incluye:
  - Tabla de datos con paginación y ordenamiento.
  - Filtro de búsqueda local por nombre o código SAP.
  - Etiquetas de estado (Activo/Inactivo) para productos con Soft Delete.
  - Diálogo integrado para la creación y edición de productos.
  - Confirmación de eliminación y opción de restauración.

### 4. Navegación y Rutas
- **Rutas (`src/router/index.ts`)**: Añadida la ruta `/products` con restricción de acceso solo para administradores.
- **Sidebar (`src/components/layout/DashboardLayout.vue`)**: Añadido el enlace "Productos" en la sección de "Gestión de Base" con el icono `pi pi-box`.

## Verificación Sugerida
1. Acceder al menú lateral y hacer clic en **"Productos"**.
2. Verificar que se listan los productos existentes.
3. Crear un nuevo producto (ej. "Cosmo Oil", Unidad "L").
4. Editar un producto existente y guardar los cambios.
5. Eliminar un producto y verificar que cambia a estado "Inactivo".
6. Restaurar el producto eliminado y verificar que vuelve a estar "Activo".
