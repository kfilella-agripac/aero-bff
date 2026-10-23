# Acceso fitosanitario

El rol `fitosanitario` dispone de los menús de órdenes y productos, y abre `/fumigation-orders` al iniciar sesión. Puede elaborar órdenes para cualquier finca, consultar sus propias órdenes, capturar su firma y descargar el PDF. El nombre del técnico se muestra como solo lectura y lo fija el backend. En órdenes con `phytosanitary_user_id`, también se conserva como solo lectura al editar como administrador.

En **Productos** (`/products`) puede consultar el catálogo, crear productos y editar nombre, unidad y código SAP. No dispone de acciones para eliminar ni restaurar productos, y la API también bloquea esas acciones. Las unidades disponibles son LT, KG y GLS, conforme a la validación del backend. El catálogo se actualiza en los selectores de productos después de guardar.

El detalle muestra el avance en hectáreas y estado, sin acciones ni datos de la planificación operativa para el fitosanitario. Administrador y jefe de pista mantienen esas acciones.

El administrador dispone del menú **Fitosanitarios** (`/fitosanitarios`) para listar, crear, editar y dar de baja cuentas. Se solicitan nombre completo, correo, contraseña y confirmación. La baja conserva las órdenes y elimina el acceso. No hay pantalla de asignaciones: todas las fincas están disponibles.

La sesión reconoce el nuevo rol en login y `/me`. La caché de Vue Query se limpia al iniciar/cerrar sesión o recibir un HTTP 401 para evitar compartir datos entre cuentas. Las rutas administrativas y operativas redirigen al fitosanitario a su módulo de órdenes.

## Verificación

```bash
npm test
npm run build
```

`src/router/fitosanitarioAccess.test.ts` verifica navegación por rol, acceso anónimo, administración, destinos directos y aislamiento de caché entre sesiones.

Para verificar una compilación sin escribir el `dist` del contenedor:

```bash
npm run build -- --outDir /tmp/aero-fito-build
```

El frontend de desarrollo en Docker usa el código montado con recarga automática. El frontend de producción servido por nginx requiere reconstruir su imagen para incorporar los cambios.

La implementación comprende la web Vue y la API Laravel. No cambia la aplicación Flutter.
