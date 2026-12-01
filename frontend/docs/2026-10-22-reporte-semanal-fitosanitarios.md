# Actividad fitosanitaria

Disponible para administradores y jefes de pista en **Reportes → Actividad fitosanitaria**, y directamente en `/reports/fitosanitarios`.

La consulta inicia en la semana actual según la hora de Ecuador, independientemente de la zona horaria del navegador. El selector en español permite consultar semanas anteriores y la semana en curso. Se puede filtrar por fitosanitario, revisar el resumen, abrir una orden para consultar su contenido y productos y descargar Excel. El archivo tiene hojas Resumen, Órdenes y Productos.

La semana en curso muestra la actividad registrada hasta el momento y se identifica como **Semana en curso**. Su Excel se puede descargar; el envío semanal está deshabilitado hasta que cierre el período. Esta consulta no genera una copia persistida ni adelanta los correos programados.

El historial muestra las copias generadas y el estado de cada destinatario: pendiente, entregado, fallido u omitido. Incluye descarga de la copia guardada y paginación. Actualizar historial permite revisar el avance de la cola.

Solo el administrador puede iniciar un envío o reintentar pendientes. El diálogo de envío informa que se enviará el consolidado de todos los técnicos a todos los administradores y jefes vigentes, incluso cuando la consulta esté filtrada por un técnico. Los entregados no se reenvían. No hay asignaciones ni configuración manual de destinatarios.

Los filtros pendientes deshabilitan la descarga y el envío hasta consultar, de modo que ambas acciones correspondan al período visible. Los Excel de reportes enviados usan el contenido guardado al generar el reporte.

La columna **Acciones** permite abrir la orden con el icono de ojo. El modal muestra un documento HTML adaptable con el diseño del PDF: cabecera, datos generales, recomendación técnica, secuencia de mezcla, observaciones y firma. No incrusta un archivo PDF. Se obtiene la orden vigente desde `/fumigation-orders/{id}` y la descarga PDF sigue disponible como una acción independiente. La copia histórica del reporte permanece en su Excel guardado. La carga utiliza autenticación, permite reintentar ante errores y descarta respuestas tardías al cerrar o cambiar de orden.

```bash
npm test -- src/utils/activityWeek.test.ts src/router/fitosanitarioAccess.test.ts
npm run build
```

Requiere las nuevas rutas y migraciones del backend, además de SMTP, scheduler y cola activos en el entorno de destino. Las pruebas de frontend verifican el calendario de Ecuador, los años ISO y el acceso por rol.
