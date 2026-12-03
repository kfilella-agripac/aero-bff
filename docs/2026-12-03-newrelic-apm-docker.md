# New Relic APM en `aero-bff` (QA / Producción)

## Resumen
Se integró el agente PHP de **New Relic APM** (`newrelic-php5`, tarball oficial `12.13.0.43`) en la imagen Docker unificada de `aero-bff` para monitorear Symfony 7.4 (PHP-FPM 8.4) y correlacionar trazas distribuidas (*Distributed Tracing*) hacia `SAeroPlanificacion`.

## Comportamiento por entorno
- **Desarrollo local (`compose.yaml`):** Por defecto `/usr/local/etc/php/conf.d/zz-newrelic.ini` queda con `newrelic.enabled = false`. Mientras no se defina `NEW_RELIC_LICENSE_KEY`, el agente permanece desactivado.
- **QA / Producción (Dokploy):** Al definir `NEW_RELIC_LICENSE_KEY`, `docker/entrypoint.sh` habilita `newrelic.enabled = true` y `newrelic.distributed_tracing_enabled = true` antes de arrancar PHP-FPM.

## Variables de entorno en Dokploy
Configurar en la pestaña **Environment** del servicio `aero-bff`:

```env
NEW_RELIC_LICENSE_KEY=<INGEST_LICENSE_KEY_DE_LA_CUENTA>
NEW_RELIC_APP_NAME=Aero-BFF-QA
```

*(En producción usar `NEW_RELIC_APP_NAME=Aero-BFF-PROD`. Usar la misma `NEW_RELIC_LICENSE_KEY` que `SAeroPlanificacion` para unificar el Service Map y las trazas).*

## Archivos modificados
- `Dockerfile`: instala el agente PHP de New Relic desde el tarball oficial y lo deja desactivado por defecto en `zz-newrelic.ini`.
- `docker/entrypoint.sh`: habilita y configura `zz-newrelic.ini` dinámicamente solo cuando `NEW_RELIC_LICENSE_KEY` tiene valor.
