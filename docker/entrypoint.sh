#!/usr/bin/env bash
set -e

cd /var/www/html

if [ -f bin/console ] && [ -f vendor/autoload.php ]; then
    php bin/console cache:clear --no-warmup || true
    php bin/console cache:warmup || true
    chown -R www-data:www-data var
fi

echo "[aero-bff+front] Arrancando Nginx + PHP-FPM..."
exec "$@"
