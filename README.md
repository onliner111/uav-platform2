# UAV Platform 2

Docker-first monorepo for a UAV operations platform derived from the Axure prototype.

## Workspace

- `apps/web`: Vue 3 + Vite + Element Plus front-end
- `apps/api`: NestJS API
- `packages/*`: shared libraries and configs
- `infra/*`: Docker, nginx, and operational scripts
- `docs/*`: staged delivery, architecture, prototype analysis, and status tracking
- `tests/e2e`: Playwright end-to-end tests

## Quick start

1. Copy `.env.example` to `.env`.
2. Start the stack with `docker compose up --build`.
3. Web runs on `http://localhost:5173`, API on `http://localhost:3000`, nginx on `http://localhost:8080`.
4. For scale-out foundation services during architecture validation, optionally start `docker compose --profile scale-out up --build`.

## Current scope

This repository now implements the accepted delivery baseline:

- monorepo structure and Docker-first runtime
- Vue front-end with business-domain pages, guarded routes, and permission-aware menus
- NestJS API with CRUD, lifecycle rules, audit logging, and shared file-backed persistence
- Docker Compose, nginx, health checks, restart validation, and persistence-across-restart verification
- Scale-out foundation scaffolding for ingest, realtime state, media index, event replay, TimescaleDB, and optional Redpanda
- staged delivery, user, operations, training, and handover documentation

Deferred scope and next execution items are tracked in the stage, status, and delivery documents rather than in hidden context.

## Documentation

- User guide: `docs/user-guide/`
- Delivery docs: `docs/delivery/`
- Docker runtime recovery runbook: `docs/delivery/07-Docker运行时异常处理.md`
- Architecture notes: `docs/architecture/`
- Scale-out foundation notes: `docs/architecture/scale-out-foundation.md`
- Prototype mapping: `docs/prototype/`
- Delivery stages: `docs/stages/`
- Runtime and handoff status: `docs/status/`
- Next actions / 后续任务清单: `docs/status/next-actions.md`
- Execution breakdown / 原子执行分拆: `docs/status/execution-breakdown.md`
- OpenAPI contract: `openapi/api.yaml`
