# =============================================================================
# Aero-Front: atajos de Docker
# Requisito: el stack de Docker vive en aero-back/ (carpeta hermana).
# Este Makefile se ejecuta desde aero-front/ y delega en ese compose.
#
# Ejemplos:
#   make install       # npm install dentro del contenedor
#   make lint          # ESLint
#   make typecheck     # vue-tsc
#   make preview       # regenera la imagen nginx (preview en :8081)
# =============================================================================

SHELL := /bin/bash
COMPOSE := docker compose -f ../aero-back/compose.yaml
FRONT := $(COMPOSE) exec frontend

.PHONY: help install build lint typecheck shell sh logs preview

help: ## Muestra esta ayuda
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2}'

install: ## npm install dentro del contenedor
	$(FRONT) npm install

build: ## Build de producción dentro del contenedor (genera /app/dist)
	$(FRONT) npm run build

lint: ## ESLint
	$(FRONT) npm run lint

typecheck: ## Verificación de tipos (vue-tsc)
	$(FRONT) npx vue-tsc --noEmit

shell: ## Terminal sh dentro del contenedor frontend
	$(FRONT) sh

sh: ## Alias de shell (terminal dentro del contenedor frontend)
	$(FRONT) sh

logs: ## Logs del dev server
	$(COMPOSE) logs -f frontend

preview: ## Regenera la imagen nginx (preview de producción en http://localhost:8081)
	$(COMPOSE) up -d --build nginx
