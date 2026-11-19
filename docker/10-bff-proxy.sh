#!/bin/sh
set -eu

CONF_FILE="/etc/nginx/conf.d/api-proxy.inc"

if [ -n "${BFF_UPSTREAM:-}" ]; then
    cat > "$CONF_FILE" <<EOF
location /api {
    proxy_pass ${BFF_UPSTREAM};
    proxy_set_header Host \$host;
    proxy_set_header X-Real-IP \$remote_addr;
    proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto \$scheme;
    proxy_read_timeout 120s;
}
EOF
else
    rm -f "$CONF_FILE"
fi
