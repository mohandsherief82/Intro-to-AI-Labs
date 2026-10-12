.PHONY: install backend frontend dev

.DEFAULT_GOAL := help

help: ## Show available Makefile commands
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-15s\033[0m %s\n", $$1, $$2}'

install: ## Install dependencies for both Python (uv) and Angular (npm/pnpm)
	uv sync
	cd frontend && npm install

backend: ## Run the FastAPI backend independently
	uv run uvicorn backend.main:app --reload --port 8000

frontend: ## Run the Angular frontend independently
	npm --prefix frontend start

dev: ## Run both backend and frontend concurrently (Ctrl+C kills both)
	@trap 'kill 0' EXIT; \
	uv run uvicorn backend.main:app --reload --port 8000 & \
	npm --prefix frontend start & \
	wait

test: ## run test file to test each algorithem 
	cd Lab-01/backend && uv run test.py
