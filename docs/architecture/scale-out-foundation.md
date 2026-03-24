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
- PostgreSQL-compatible persistence remains the long-term target for this layer.
- The current repository still contains a file-backed persistence adapter, but it is now complemented by replayable event records and realtime-oriented read models.

### Realtime and ingest foundation

- New `ingest` module accepts reduced-scale simulated:
  - drone heartbeat events
  - drone telemetry events
  - algorithm result events
- New `realtime` module exposes:
  - current drone live state
  - recent telemetry history
- Redis remains the intended future hot-state store; current local validation keeps the API contract in place while using the existing app store.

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
- Optional Redpanda service is now present in Docker Compose behind the `scale-out` profile, so a future queue-backed implementation can replace the current in-process publisher without breaking API boundaries.

### Media foundation

- New `media` module indexes image/video-style metadata independently from the task and alarm modules.
- MinIO remains the object storage target.
- The current step covers metadata indexing and replayable ingest records; realtime streaming and transcoding remain future work.

### Timeseries direction

- Docker Compose now uses a TimescaleDB PostgreSQL image for the database service.
- Current code does not yet persist telemetry into Timescale hypertables, but the infrastructure direction is now explicit and documented.

## API Additions

The scale-out foundation introduces the following API groups:

- `/api/v1/ingest/*`
- `/api/v1/realtime/*`
- `/api/v1/media/assets`
- `/api/v1/events/replay`

These interfaces are intentionally small and local-first. Their purpose is to stabilize contracts before queue-backed, Redis-backed, and Timescale-backed implementations are introduced.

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
