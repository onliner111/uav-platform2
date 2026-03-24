# Stage 8 - Delivery Planning

## Goal

Assess the current system from a formal delivery perspective, identify placeholder or shell-grade implementations that must be promoted to production-grade behavior, and define the next execution stages after Stage 7.

## Prototype pages

All currently implemented domains, with emphasis on login, system administration, resource center, flight task, alarm/work-order workflow, workflow rules, and algorithm center.

## API scope

All currently exposed business endpoints, especially modules that already support CRUD or status transitions but may still rely on simplified rules, simplified persistence, or mock behavior.

## Data model

Users, roles, departments, drones, airports, payloads, pilots, routes, flight tasks, alarms, work orders, workflow templates, workflow rules, event levels, algorithms, and algorithm runs.

## Task breakdown

- Review each module for delivery maturity rather than only feature presence
- Classify current capabilities into four levels:
  - delivery-ready baseline
  - demo-ready but not formalized
  - placeholder / shell implementation
  - deferred capability
- Identify which Stage 7 implementations must be upgraded from placeholder behavior to formal business behavior
- Define the next post-Stage-7 stages around delivery outcomes instead of prototype page coverage
- Record known environmental blockers separately from application-code gaps

## Current maturity assessment

### 1. Login and session

- Current state: demo-ready but not fully formalized
- Already present:
  - login page aligned to prototype baseline
  - login API
  - session payload
  - menu loading and basic shell navigation
- Still needs formalization:
  - logout flow
  - session expiration and invalid-token handling
  - clearer error messages and recovery behavior
  - stronger role/menu linkage and permission enforcement

### 2. System administration

- Current state: demo-ready and partially formalized
- Already present:
  - department CRUD
  - role CRUD
  - user CRUD
  - login log view
  - operation log view
  - config list view
- Still needs formalization:
  - finer-grained RBAC behavior
  - stronger validation and uniqueness constraints
  - clearer menu/role/user relationships
  - audit completeness for all admin mutations

### 3. Resource center

- Current state: demo-ready and partially formalized
- Already present:
  - drone CRUD
  - airport CRUD
  - payload CRUD
  - pilot CRUD
- Still needs formalization:
  - business constraints between resources
  - referential checks before delete
  - richer status rules
  - clearer integration with task assignment

### 4. Flight task and route

- Current state: demo-ready but still simplified
- Already present:
  - route CRUD
  - flight task CRUD
  - task status progression
  - record/media summary display
- Still needs formalization:
  - stronger task state machine
  - route-to-task dependency checks
  - route editing beyond simple summary fields
  - richer record/media traceability
  - eventual map editing and flight-control integration

### 5. Alarm and work order

- Current state: strongest functional baseline, but still simplified
- Already present:
  - alarm list
  - alarm verification
  - alarm escalation to work order
  - work-order status progression
- Still needs formalization:
  - duplicate-escalation rules
  - state preconditions and completion rules
  - assignee and responsibility constraints
  - richer audit trail and operator attribution
  - rule-driven flow instead of only direct button-trigger transitions

### 6. Workflow rules

- Current state: recently upgraded from placeholder to demo-ready CRUD
- Already present:
  - workflow template CRUD
  - workflow rule CRUD
  - rule enable/disable
  - event-level CRUD
- Still needs formalization:
  - rules must actually influence alarm/work-order flow
  - stronger validation for conflicting rules
  - event-level linkage to SLA and escalation behavior
  - administrative governance around template lifecycle

### 7. Algorithm center

- Current state: recently upgraded from placeholder to demo-ready CRUD
- Already present:
  - algorithm CRUD
  - algorithm-run CRUD
  - algorithm-run status progression
- Still needs formalization:
  - algorithm-to-scenario binding rules
  - real result query and history traceability
  - provider-level integration with external algorithm services
  - stronger lifecycle rules between algorithm status and runnable jobs

### 8. Persistence

- Current state: transitional
- Already present:
  - shared file-backed persistence layer
  - test coverage through temp-file persistence
- Still needs formalization:
  - decision whether final delivery remains file-based or is promoted to a full database-backed model
  - backup and restore procedures
  - migration/versioning strategy
  - stronger concurrency and integrity guarantees

### 9. Infrastructure and deployment

- Current state: build-time baseline is strong, runtime confirmation is blocked
- Already present:
  - Docker-first build workflow
  - Compose services
  - health checks
  - nginx gateway
  - validation embedded into Docker builds
- Still needs formalization:
  - stable runtime start behavior in target environment
  - deployment and rollback verification
  - resource sizing guidance
  - production parameter checklist

### 10. External integrations

- Current state: intentionally deferred / placeholder by design
- Already present:
  - abstraction direction documented
- Still needs implementation:
  - real drone provider
  - real algorithm provider
  - real SMS/captcha provider
  - real object-storage integration policies beyond local baseline

## Placeholder-to-formalization summary

The main areas that should now be treated as "must upgrade from placeholder or shell behavior" are:

- session and RBAC enforcement
- persistence strategy and data integrity
- task, alarm, work-order, workflow, and algorithm business rules
- referential integrity across CRUD domains
- runtime deployment verification in a stable Docker environment

The main areas that can remain "deferred capability" if the delivery scope allows are:

- real drone hardware integration
- advanced map drawing and flight-control features
- real algorithm execution backends
- advanced multi-tenant or enterprise-grade permission detail

## Proposed next stages

### Stage 9 - Formalization Audit

- Inspect all current modules against delivery criteria
- Produce a formal module maturity checklist
- Mark every current behavior as:
  - accepted for delivery
  - must upgrade in current release
  - defer to next release

### Stage 10 - Data and Permission Formalization

- Finalize persistence direction
- strengthen RBAC and menu authorization
- add integrity checks and mutation validation
- strengthen audit coverage

### Stage 11 - Core Business Rule Formalization

- formalize task lifecycle
- formalize alarm-to-work-order flow
- connect workflow rules to actual behavior
- formalize algorithm/run lifecycle

### Stage 12 - Deployment and Runtime Acceptance

- resolve Docker runtime blocker
- verify deployment/restart behavior
- verify persisted data across restarts
- finalize operational acceptance checklist

### Stage 13 - Delivery and Handover

- finalize test report
- finalize acceptance artifacts
- finalize user/admin/training materials
- prepare handover and release package

## Test checklist

- Confirm the maturity assessment against actual code behavior
- Confirm which features are still placeholder or deferred
- Validate that every proposed next stage maps to a real delivery gap

## Definition of done

The project has a delivery-oriented roadmap that clearly separates:

- what is already good enough to deliver
- what is present but still simplified
- what remains placeholder behavior
- what is intentionally deferred to later releases

## Current risks

There is a risk of overestimating delivery readiness because many modules now have CRUD or status buttons but still rely on simplified business rules.
There is a risk of mixing environmental Docker failures with application readiness; these must be tracked separately.
There is a risk of keeping transitional persistence too long without formally deciding the production persistence approach.
