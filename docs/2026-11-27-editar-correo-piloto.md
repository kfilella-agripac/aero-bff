# Edición de correo de pilotos en el frontend

## Cambio realizado
- **`src/views/pilots/PilotsView.vue`**: Se habilitó el campo de correo electrónico también en el diálogo de edición de pilotos (quitando `v-if="!editingPilot"`) y se añadió validación de formato de correo y de longitud mínima de contraseña cuando se ingresa una nueva contraseña al editar.
