# Stage 12 - Deployment and Runtime Acceptance

## Goal

Prove that the delivered system can be built, started, restarted, verified, and recovered in the target Docker environment.

## Prototype pages

All implemented pages, validated through deployment smoke checks.

## API scope

All deployed services and health endpoints.

## Data model

All persisted data that must survive service restarts in the accepted delivery environment.

## Task breakdown

- Resolve the current Docker runtime blocker
- Re-verify Compose startup and health sequencing
- Verify stable runtime for `api`, `web`, and `nginx`
- Verify persisted data across restart
- Verify logs, health checks, and operator-facing diagnostics
- Finalize deployment and rollback validation
- Record environment prerequisites and limitations

## Inputs

- [Stage 10 - Data and Permission Formalization](C:\codex\uav-platform2\docs\stages\10-data-permission-formalization.md)
- [Stage 11 - Core Business Rule Formalization](C:\codex\uav-platform2\docs\stages\11-business-rule-formalization.md)
- [管理员部署手册](C:\codex\uav-platform2\docs\delivery\01-管理员部署手册.md)
- [运行维护手册](C:\codex\uav-platform2\docs\delivery\04-运行维护手册.md)

## Detailed checklist

- [x] Docker target environment selected
- [x] new containers can start normally in target environment
- [x] `docker compose build` accepted
- [x] `docker compose up -d` accepted
- [x] health endpoints accepted
- [x] web and gateway access accepted
- [x] restart behavior accepted
- [x] persistence across restart accepted
- [x] rebuild or rollback path accepted
- [x] environment prerequisites written down

## Outputs

- runtime acceptance evidence
- deployment validation record
- restart/persistence evidence
- environment constraints list

## Stage result

- Docker Desktop runtime blocker was resolved by restarting the Desktop engine after it became stuck in a state where newly created containers remained in `Created`
- Minimal runtime verification now passes again with `docker run --rm alpine:3.20 echo hi`
- Project runtime verification passes with `docker compose up -d --force-recreate api web nginx`
- Health and entry endpoints now pass for direct API access, nginx-routed API access, and gateway web access
- Persistence across restart is verified by creating a department record, restarting `api`, and confirming the record remains available

## Test checklist

- `docker compose build`
- `docker compose up -d`
- health endpoint verification
- web entry verification
- restart verification
- persistence-across-restart verification
- rollback or rebuild verification

## Definition of done

The system is not only build-green but can also be started and re-started in the accepted Docker environment with predictable behavior and preserved data where required.

## Exit criteria

When deployment and restart acceptance are green in the target environment, proceed automatically to Stage 13.

## Auto-advance rule

If build, startup, restart, persistence, and operator verification are all green in the accepted environment, mark Stage 12 complete and start Stage 13.

## Current risks

Docker Desktop runtime state can still require an engine restart if the host leaves new containers stuck in `Created`; this recovery step should be noted in environment operations guidance.

## Status

Completed on 2026-03-23; Stage 13 handover finalization can now be treated as complete against the accepted runtime baseline.
