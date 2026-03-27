# Stage 14 - Business System Implementation

## Goal

Transition the current prototype-aligned delivery baseline into a genuinely runnable business system, while preserving the UI fidelity already achieved and extending the backend toward a future fleet-scale architecture.

## Scope summary

This stage combines three execution tracks under one plan:

- replace prototype-carried runtime pages with native Vue pages that still match the Axure prototype
- replace demo-oriented backend persistence and partial mock workflows with real business data handling and stricter domain logic
- continue the scale-out foundation so the control plane can later evolve into a separated realtime/data plane architecture

## Inputs

- [Stage 13 - Delivery and Handover](C:\codex\uav-platform2\docs\stages\13-delivery-handover.md)
- [Strict Prototype Mode](C:\codex\uav-platform2\docs\prototype\strict-prototype-mode.md)
- [Scale-Out Foundation](C:\codex\uav-platform2\docs\architecture\scale-out-foundation.md)
- [System Overview](C:\codex\uav-platform2\docs\architecture\system-overview.md)
- [Data Dictionary](C:\codex\uav-platform2\docs\architecture\data-dictionary.md)
- [Database Migration Implementation Plan](C:\codex\uav-platform2\docs\architecture\database-migration-implementation-plan.md)

## Business tracks

### Track A - Native front-end replacement

- Use the Axure prototype as the only UI/UX acceptance source.
- Replace runtime iframe/prototype-carried pages with native Vue implementations.
- Preserve:
  - page layout
  - field placement
  - table columns
  - modal hierarchy
  - button positions
  - key interaction flow
- Do not merge pages or redesign information architecture.

### Track B - Real business backend

- Move from file-backed transitional persistence toward PostgreSQL-backed business storage.
- Formalize:
  - entity relationships
  - uniqueness constraints
  - foreign-key style integrity
  - state transitions
  - audit events
- Keep existing module boundaries where possible:
  - `auth`
  - `rbac`
  - `org-admin`
  - `resource`
  - `route`
  - `flight-task`
  - `alarm`
  - `work-order`
  - `workflow`
  - `algorithm`

### Track C - Scale-out evolution

- Keep the new `ingest`, `realtime`, `media`, and `events/replay` contracts in place.
- Continue isolating control-plane logic from realtime-style data flow.
- Prepare future replacements for:
  - in-process event bus -> queue-backed bus
  - file-backed store -> PostgreSQL and Redis
  - local telemetry history -> Timescale-backed history
  - metadata-only media ingest -> independent media service

## Priority order

1. Login page native rewrite with prototype parity
2. Shared shell and dashboard native rewrite with prototype parity
3. Flight task and route management native pages plus real backend task logic
4. Alarm center, verification, and work-order closed loop
5. Resource center and system administration
6. Workflow rules and algorithm center
7. PostgreSQL persistence migration for accepted business entities
8. Scale-out storage/event-bus implementation upgrades

## Detailed checklist

### UI implementation

- [ ] login page rewritten natively and accepted against prototype
- [ ] shared shell rewritten natively and accepted against prototype
- [ ] dashboard rewritten natively and accepted against prototype
- [ ] flight task pages rewritten natively and accepted against prototype
- [ ] route pages rewritten natively and accepted against prototype
- [ ] resource center pages rewritten natively and accepted against prototype
- [ ] alarm/work-order pages rewritten natively and accepted against prototype
- [ ] system administration pages rewritten natively and accepted against prototype
- [ ] workflow and algorithm pages rewritten natively and accepted against prototype

### Backend business implementation

- [ ] business entities mapped to PostgreSQL-ready schema
- [ ] file-backed persistence removed from accepted runtime path for core business entities
- [ ] task-route-resource relationships fully validated
- [ ] alarm-to-work-order lifecycle fully formalized
- [ ] workflow rules actively influence escalation and assignment
- [ ] algorithm runs and business references fully formalized
- [ ] audit trail extended across core mutations and state transitions

### Scale-out preparation

- [ ] realtime ingest contracts kept stable while backend implementation evolves
- [ ] event replay remains available for business traceability
- [ ] Redis-backed hot state plan documented and staged
- [ ] Timescale-backed telemetry persistence plan documented and staged
- [ ] optional queue-backed event bus implementation staged behind clear boundary
- [ ] media metadata boundary separated from future streaming service concerns

## Required artifacts

- native-page acceptance records against prototype
- updated schema and persistence design notes
- revised OpenAPI contract
- updated scale-out architecture note
- updated test and capacity-validation records

## Test checklist

- each rewritten page must be compared against the corresponding Axure page before acceptance
- core business APIs must pass unit, integration, and e2e coverage
- `task -> alarm -> work-order` must remain a full end-to-end tested chain
- reduced-scale local ingest/realtime/media validation must stay green
- local validation must explicitly note that larger-scale tests are still required later

## Definition of done

This stage is complete only when the accepted runtime no longer depends on prototype page rendering for core business pages, core business data is handled by real backend logic rather than delivery-time placeholders, and the scale-out foundation remains compatible with future queue/cache/timeseries upgrades.

## Exit criteria

- core runtime pages are native and prototype-accurate
- core business workflows are backed by real business logic and durable storage
- scale-out boundary modules remain intact and documented
- local reduced-scale validation is green
- deferred large-scale testing remains explicitly tracked

## Current risks

- Prototype fidelity can regress if native rewrites introduce layout drift.
- PostgreSQL migration can destabilize currently accepted demo/runtime flows if done in large batches.
- The current repository can validate architecture direction locally, but not final large-fleet capacity.

## Current implementation snapshot

- Native runtime entry points now exist for:
  - login page
  - shared shell
  - dashboard page
- all `/flight/*` pages
- all `/alarms*` and `/work-orders*` pages
- all `/resources*` pages
- all `/workflow*` pages
- all `/algorithm*` pages
- all `/admin*` pages
- Current front-end runtime uses a mix of dedicated native pages and domain-specific native carrier pages to keep the accepted shell path inside Vue rather than the prototype iframe path.
- PostgreSQL migration batches 1 to 6 now cover the accepted backend paths for core business modules, and reduced-scale Docker validation is green under the PostgreSQL driver.
- Redis hot state, Timescale telemetry storage, and the optional Redpanda queue-backed event bus have all been implemented and Docker-validated at reduced scale.
- Remaining stage-14 closure items are now concentrated in user-owned Axure manual acceptance, large-scale capacity validation, and external real-device/map/algorithm integrations.
