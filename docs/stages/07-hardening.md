# Stage 7 - Hardening

## Goal

Finish integrated testing, deployment hardening, and delivery artifacts.

## Prototype pages

All pages

## API scope

All domains, observability, and deployment verification.

## Data model

All shared entities and their production defaults.

## Task breakdown

- Cross-module regression
- Deployment validation
- Delivery docs and operational checks
- Docker runtime stabilization for all services
- Front-end bundle hardening and route-level code splitting
- Deeper CRUD and state transition coverage for shell-complete modules
- Alarm escalation to work-order creation and status progression
- Route CRUD and flight-task status progression
- Workflow template/rule/event-level CRUD
- Algorithm repository/run CRUD and run-status progression

## Test checklist

- Full regression suite
- Compose smoke test
- OpenAPI validation

## Definition of done

The system is documented, testable, and ready for continued feature implementation.

## Current risks

Performance tuning and security review are not yet complete.
The codebase now includes a shared file-backed persistence layer for the mutable Stage 7 domains, and build-time validation remains green, but final runtime verification is currently blocked by a local Docker container-start anomaly rather than failing application tests.
The prior front-end chunk warning has been resolved, but additional dependency discipline is still required as more UI behavior is added.
The remaining blocker is environmental: newly created containers, including a minimal Alpine check container, stall in `Created` in this local Docker Desktop runtime.
