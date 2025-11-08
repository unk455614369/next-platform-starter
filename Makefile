.PHONY: help up down build seed test lint fmt clean logs

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  %-15s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

up: ## Start all services with docker-compose
	docker compose up --build -d
	@echo "GaiaMind is starting..."
	@echo "Web: http://localhost:3000"
	@echo "API: http://localhost:8080"
	@echo "ML: http://localhost:8000"

down: ## Stop all services
	docker compose down

build: ## Build all docker images
	docker compose build

seed: ## Seed the database with demo data
	@echo "Seeding database..."
	node infra/scripts/seed.js

test: ## Run all tests
	@echo "Running API tests..."
	cd apps/api && npm test
	@echo "Running ML tests..."
	cd apps/ml && python -m pytest
	@echo "Running E2E tests..."
	cd apps/web && npm run test:e2e

lint: ## Lint all code
	@echo "Linting API..."
	cd apps/api && npm run lint
	@echo "Linting Web..."
	cd apps/web && npm run lint
	@echo "Linting ML..."
	cd apps/ml && python -m flake8 .

fmt: ## Format all code
	@echo "Formatting API..."
	cd apps/api && npm run format
	@echo "Formatting Web..."
	cd apps/web && npm run format
	@echo "Formatting ML..."
	cd apps/ml && python -m black .

logs: ## Show logs from all services
	docker compose logs -f

clean: ## Clean up containers, volumes, and build artifacts
	docker compose down -v
	rm -rf node_modules apps/*/node_modules apps/ml/__pycache__ apps/ml/.pytest_cache

ps: ## Show running services
	docker compose ps

restart: ## Restart all services
	docker compose restart

shell-api: ## Open shell in API container
	docker compose exec api sh

shell-ml: ## Open shell in ML container
	docker compose exec ml sh

shell-mongo: ## Open MongoDB shell
	docker compose exec mongo mongosh -u admin -p gaiamind_secret_2025 gaiamind
