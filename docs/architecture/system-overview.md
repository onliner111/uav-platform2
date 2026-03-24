# System Overview

## Foundation decisions

- Front-end: Vue 3 + Vite + Element Plus + Pinia + Vue Router
- API: NestJS with modular domain structure and Swagger output
- Infrastructure: Docker Compose with TimescaleDB/PostgreSQL, Redis, MinIO, nginx, and optional Redpanda scale-out profile
- Integration strategy: provider abstractions with mock implementations first
- Scale-out strategy: separate control plane and realtime/data plane before large fleet rollout

## Domain modules

- Authentication and RBAC
- Resource center
- Flight task and route management
- Alarm center and work-order workflow
- Algorithm center
- Audit and file services
- Realtime state, ingest, media indexing, and event replay

## Scale-out target

- Control plane:
  - users, permissions, assets, routes, tasks, work orders, workflow rules, algorithm configs
  - primary store: PostgreSQL / TimescaleDB
- Data plane:
  - device ingest, telemetry, heartbeat, event streaming, media ingest, historical replay
  - supporting services: Redis, Redpanda, MinIO, timeseries storage
- Current release constraint:
  - local validation uses reduced simulation volume
  - larger scale verification must be executed later in a suitable environment

## Shared modeling baseline

- Unified ER diagram and relationship baseline: `docs/architecture/er-diagram.md`
- Shared field reference: `docs/architecture/data-dictionary.md`
- Database schema draft for PostgreSQL / TimescaleDB: `docs/architecture/database-schema-draft.md`
- PowerDesigner reverse-engineering import file: `docs/architecture/powerdesigner-import-postgresql.sql`
- PowerDesigner Chinese-readable import file: `docs/architecture/powerdesigner-import-postgresql-cn.sql`
- PowerDesigner hybrid import file (code=en, name=cn semantic via comments): `docs/architecture/powerdesigner-import-postgresql-code-en-name-cn.sql`
