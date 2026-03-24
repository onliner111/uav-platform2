# Stage 10 - Data and Permission Formalization

## Goal

Upgrade transitional persistence and simplified authorization behavior into a formal delivery baseline with stronger integrity, clearer constraints, and auditable mutation behavior.

## Prototype pages

Login, system administration, and all pages that mutate business data.

## API scope

Auth, RBAC, org-admin, resource, route, flight-task, alarm, work-order, workflow, and algorithm modules.

## Data model

Session, user, role, department, resource entities, route/task entities, workflow entities, algorithm entities, and audit records.

## Task breakdown

- Decide final persistence direction for current release
- Formalize backup, restore, and restart persistence expectations
- Strengthen RBAC and menu enforcement
- Add validation, uniqueness, and integrity checks for core admin data
- Add referential integrity checks to mutable business domains
- Improve mutation audit coverage
- Standardize error responses and invalid-operation handling

## Must-upgrade focus areas

- logout and invalid-session handling
- role/menu/user relationship enforcement
- delete/update safeguards where related data exists
- clearer permission boundaries by module
- more reliable mutation traceability

## Inputs

- [Stage 09 - Formalization Audit](C:\codex\uav-platform2\docs\stages\09-formalization-audit.md)
- [API Summary](C:\codex\uav-platform2\docs\architecture\api-summary.md)
- [Data Dictionary](C:\codex\uav-platform2\docs\architecture\data-dictionary.md)

## Detailed checklist

- [x] Persistence strategy for current release formally decided
- [x] Backup and restore baseline documented
- [x] logout behavior implemented or explicitly deferred
- [x] invalid-session behavior implemented
- [x] RBAC/menu enforcement tightened
- [x] admin uniqueness and validation rules tightened
- [x] referential integrity checks added to mutable domains
- [x] mutation audit coverage reviewed and expanded
- [x] invalid-operation responses standardized

## Outputs

- persistence decision and constraints
- permission/rbac formalization baseline
- integrity rules for mutable domains
- audit and error-handling baseline

## Stage result

- Persistence baseline accepted for this release: shared file-backed store with Docker-mounted data path and documented restart expectations
- Logout is implemented end-to-end; invalid-session expiry remains explicitly deferred because the current delivery baseline still uses a mock session payload rather than real token invalidation
- Menu filtering and route access now respect permission keys on the front end
- Admin and resource mutation paths now enforce stronger uniqueness, reference, and delete-safeguard rules
- Mutation audit logging now covers a broader set of create, update, delete, and lifecycle actions

## Test checklist

- Authorization regression tests
- Persistence/restart verification
- Invalid-input and invalid-state tests
- Audit-log verification for admin and business mutations

## Definition of done

The system has a coherent data and permission baseline suitable for controlled delivery and user training without relying on informal operator assumptions.

## Exit criteria

When data integrity and permission behavior meet the checklist, proceed automatically to Stage 11.

## Auto-advance rule

If persistence, permission, validation, and audit requirements are all accepted or explicitly deferred with release approval, mark Stage 10 complete and start Stage 11.

## Current risks

If persistence direction is left transitional for too long, later business-rule work may be built on unstable assumptions.

## Status

Completed on 2026-03-23; Stage 11 started automatically after checklist acceptance.
