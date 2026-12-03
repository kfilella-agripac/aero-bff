#!/usr/bin/env bash
set -e

cd /var/www/html

# Activar New Relic APM solo cuando NEW_RELIC_LICENSE_KEY esté configurada (QA/Prod)
if [ -n "${NEW_RELIC_LICENSE_KEY:-}" ]; then
    cat > /usr/local/etc/php/conf.d/zz-newrelic.ini <<EOF
newrelic.enabled = true
newrelic.license = "${NEW_RELIC_LICENSE_KEY}"
newrelic.appname = "${NEW_RELIC_APP_NAME:-Aero-BFF}"
newrelic.distributed_tracing_enabled = true
EOF
    echo "[aero-bff+front] New Relic APM habilitado (${NEW_RELIC_APP_NAME:-Aero-BFF})."
else
    printf "newrelic.enabled = false\n" > /usr/local/etc/php/conf.d/zz-newrelic.ini
fi

if [ -f bin/console ] && [ -f vendor/autoload.php ]; then
    php bin/console cache:clear --no-warmup || true
    php bin/console cache:warmup || true
    chown -R www-data:www-data var
fi

echo "[aero-bff+front] Arrancando Nginx + PHP-FPM..."
exec "$@"
