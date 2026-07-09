# Soporte de Vista Global y Desasignación en Caliente - 09 de Julio de 2026 - Frontend

## Objetivo
Habilitar la visualización consolidada de todos los vuelos de todas las pistas para el usuario Administrador y permitir remover (desasignar) de forma controlada el piloto y la aeronave en caliente.

## Cambios Realizados

### 1. Opción "Todos" en el Selector de Pistas para Administradores
* **[AsignarVuelosView.vue](file:///home/kfilella/workspace/aero/aero-front/src/views/schedules/AsignarVuelosView.vue):**
  * Modificada la propiedad computada `pistasOptions` para añadir la opción de valor `'all'` con la etiqueta `'Todos'` al inicio de la lista de pistas, visible únicamente para el usuario administrador (`authStore.isAdmin`).
  * Actualizado el watcher de inicialización de pista del administrador para que se asigne por defecto en `'all'` (Todos) al cargar la pantalla.
  * Modificado el tipo reactivo de `selectedPistaId` a `ref<number | string | null>` para poder recibir el valor de texto `'all'`.
  * Ajustada la computada `schedules` para que no aplique ningún filtro si `selectedPistaId.value === 'all'`, retornando la lista completa de vuelos de todas las pistas del día.

### 2. Etiqueta Informativa de Pista por Vuelo
* **[AsignarVuelosView.vue](file:///home/kfilella/workspace/aero/aero-front/src/views/schedules/AsignarVuelosView.vue):**
  * Se añadió un banner dinámico de pista en la información secundaria del row de cada programación de vuelo (`ListTile`).
  * Esta insignia (ej: `Pista: Base Norte`) solo es visible cuando el selector de pista general se encuentra en `'Todos'`, permitiendo al administrador saber exactamente a qué pista corresponde cada vuelo de la lista unificada.

### 3. Habilitación de Desasignación (Remover Piloto/Aeronave)
* **[AsignarVuelosView.vue](file:///home/kfilella/workspace/aero/aero-front/src/views/schedules/AsignarVuelosView.vue):**
  * Agregada la propiedad `showClear` en ambos componentes `<Dropdown>` de PrimeVue para la selección de aeronave y piloto. Esto permite que aparezca un botón "X" a la derecha de los campos seleccionados para borrar el valor de forma interactiva.
  * Modificada la función `handleAssign()` removiendo la validación de guardia obsoleta que prevenía el envío de la mutación si el piloto o la aeronave seleccionados en el formulario eran nulos. Ahora se permite mutar e invocar la API con valores `null` para desasignar.
  * Corregida la clave del caché en `queryClient.setQueryData()` en el callback `onSuccess` de la mutación de asignación a `['schedules', 'jefe-pista', formattedDate]` para que coincida exactamente con la declarada en la consulta global, permitiendo el refresco reactivo instantáneo.
