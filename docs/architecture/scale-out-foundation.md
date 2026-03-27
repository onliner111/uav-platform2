# Scale-Out Foundation

## Objective

This document records the first implementation step toward a future fleet-scale UAV platform. The current repository still ships a control-plane-centric application, but it now includes explicit scale-out foundation modules so the business system can evolve without another architectural reset.

## Principles

- Keep the existing NestJS business module boundaries for control-plane workflows.
- Separate control-plane business data from realtime ingest, telemetry, event streaming, and media indexing concerns.
- Validate architecture correctness locally with reduced simulation volume.
- Treat local validation as a structural check only; do not use it as final capacity evidence.
- Require larger scale stress tests later in a suitable environment before any production rollout.

## Implemented Foundation

### Control plane

- Existing modules remain the source of truth for:
  - users, roles, departments, menus
  - drones, airports, payloads, pilots
  - routes, flight tasks, workflow rules, work orders, algorithms
- PostgreSQL-backed accepted paths are now in place for the current business modules through migration batches 1 to 6.
- The repository still keeps a file-backed adapter for compatibility, but the accepted validation path for core business entities now runs through PostgreSQL in Docker.

### Realtime and ingest foundation

- New `ingest` module accepts reduced-scale simulated:
  - drone heartbeat events
  - drone telemetry events
  - algorithm result events
- New `realtime` module exposes:
  - current drone live state
  - recent telemetry history
- Redis-backed hot state is now implemented behind `HOT_STATE_DRIVER=redis`.
- When the Redis driver is enabled, realtime writes update Redis hot state and realtime reads prefer Redis before falling back to the durable store.

### Event foundation

- New global event bus abstraction publishes replayable records for:
  - heartbeat
  - telemetry
  - task lifecycle
  - alarm lifecycle
  - work-order lifecycle
  - algorithm result
  - media ingest
- New `events` module provides event replay queries by topic and entity.
- Optional Redpanda is now wired behind `EVENT_BUS_DRIVER=redpanda` in Docker Compose and can be used as the queue-backed event bus implementation without breaking the existing API boundaries.

### Media foundation

- New `media` module indexes image/video-style metadata independently from the task and alarm modules.
- MinIO remains the object storage target.
- The current step covers metadata indexing and replayable ingest records; realtime streaming and transcoding remain future work.

### Timeseries direction

- Docker Compose now uses a TimescaleDB PostgreSQL image for the database service.
- Telemetry history now persists through the PostgreSQL accepted path and `telemetry_track_points` is migrated into a Timescale hypertable.
- Local Docker validation confirms that Timescale metadata and hypertable registration stay available after migrations.

## API Additions

The scale-out foundation introduces the following API groups:

- `/api/v1/ingest/*`
- `/api/v1/realtime/*`
- `/api/v1/media/assets`
- `/api/v1/events/replay`

These interfaces are intentionally small and local-first. Their purpose is to stabilize contracts before queue-backed, Redis-backed, and Timescale-backed implementations are introduced.
These interfaces remain intentionally small and local-first. Their purpose is to keep the contracts stable while the Docker-validated implementations move from transitional storage to Redis, Timescale, and Redpanda backed paths.

## Shared Event Types

The shared package now contains explicit scale-out event and read-model types, including:

- `DroneTelemetryEvent`
- `DroneHeartbeatEvent`
- `TaskExecutionEvent`
- `AlarmRaisedEvent`
- `WorkOrderCreatedEvent`
- `AlgorithmResultEvent`
- `MediaIngestedEvent`
- `DroneLiveState`
- `TelemetryTrackPoint`
- `EventReplayRecord`

## Local Validation Scope

Local validation in this repository should use reduced simulation volume only, for example tens to low hundreds of synthetic events or device-like updates. This is enough to validate:

- module boundaries
- data flow direction
- replay behavior
- API stability
- separation between business workflows and realtime-oriented read models

## Mandatory Follow-Up Validation

Before any production or pilot rollout targeting large fleets, the following must still be completed in a suitable environment:

- large-scale device ingest testing
- event bus throughput testing
- realtime hot-state cache validation
- trajectory and history query pressure testing
- media metadata and storage indexing stress testing
- failure-recovery testing across queue, cache, and database services

Local success in this repository must not be used as evidence that the architecture is already ready for thousands of concurrent drones.
