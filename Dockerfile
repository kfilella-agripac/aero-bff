# Aero-BFF + Aero-Front: imagen unificada de producción (Nginx + PHP-FPM 8.4 + Symfony 7.4)
#
# Multi-stage:
#   1. Compila la SPA Vue 3 (frontend/) con Node 22 y VITE_API_BASE_URL=/api.
#   2. Sirve la SPA estática con Nginx (:80) y enruta /api por FastCGI a PHP-FPM (bff/).

# --- Stage 1: Build de la SPA (Vue 3 + Vite) ----------------------------------
FROM node:22-alpine AS frontend-build

# El npm incluido en node:22 (10.9.x) falla al resolver los peer deps de vitest 4
RUN npm install -g npm@11

WORKDIR /app

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./

ARG VITE_API_BASE_URL=/api
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

RUN npm run build

# --- Stage 2: Runtime unificado (Nginx + PHP-FPM 8.4) ------------------------
FROM php:8.4.28-fpm

# Dependencias del sistema, Nginx y Supervisor
RUN apt-get update && apt-get install -y --no-install-recommends \
        git \
        unzip \
        libzip-dev \
        libicu-dev \
        libonig-dev \
        curl \
        nginx \
        supervisor \
    && docker-php-ext-install -j"$(nproc)" \
        mbstring \
        zip \
        intl \
        bcmath \
        pcntl \
        opcache \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Agente PHP de New Relic (tarball oficial; desactivado por defecto y habilitado en entrypoint si existe NEW_RELIC_LICENSE_KEY)
RUN curl -fsSL https://download.newrelic.com/php_agent/release/newrelic-php5-12.13.0.43-linux.tar.gz -o /tmp/newrelic-php5.tar.gz \
    && mkdir -p /opt/newrelic-php5 \
    && tar -xzf /tmp/newrelic-php5.tar.gz -C /opt/newrelic-php5 --strip-components=1 \
    && NR_INSTALL_SILENT=1 /opt/newrelic-php5/newrelic-install install \
    && printf "newrelic.enabled = false\n" > /usr/local/etc/php/conf.d/zz-newrelic.ini \
    && rm -f /tmp/newrelic-php5.tar.gz

# Configuración PHP (variables de entorno, límites de subida 30MB/archivo y 55MB total, FPM env)
RUN echo 'variables_order = "EGPCS"' > /usr/local/etc/php/conf.d/99-variables-order.ini \
    && printf "upload_max_filesize = 30M\npost_max_size = 55M\nmemory_limit = 256M\n" > /usr/local/etc/php/conf.d/99-uploads.ini \
    && printf "[www]\nclear_env = no\n" > /usr/local/etc/php-fpm.d/zz-env.conf

# Composer 2
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY bff/composer.json bff/composer.lock bff/symfony.lock ./
RUN composer install --no-interaction --prefer-dist --no-scripts

COPY bff/ ./
RUN composer dump-autoload --optimize \
    && mkdir -p var/cache var/log \
    && chown -R www-data:www-data var

# Bundle compilado del frontend
COPY --from=frontend-build /app/dist /usr/share/nginx/html

# Configuración Nginx, Supervisor y Entrypoint
RUN rm -f /etc/nginx/sites-enabled/default
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/supervisord.conf /etc/supervisor/conf.d/supervisord.conf
COPY docker/entrypoint.sh /usr/local/bin/docker-entrypoint
RUN chmod +x /usr/local/bin/docker-entrypoint

EXPOSE 80

ENTRYPOINT ["docker-entrypoint"]
CMD ["/usr/bin/supervisord", "-c", "/etc/supervisor/conf.d/supervisord.conf"]
