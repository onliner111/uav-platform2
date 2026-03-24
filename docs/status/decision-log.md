# Decision Log

## 2026-03-23

- Adopted Docker-first development and runtime workflow; no local package manager is required.
- Selected Vue 3 + Element Plus for the front-end shell.
- Selected NestJS for the API shell.
- Chose provider abstractions for drone, algorithm, captcha, SMS, and object storage integrations.
- Switched Docker execution from bind-mounted live installs to image builds with dependencies installed inside the image, to avoid host-environment coupling and Windows mount issues.
- Embedded validation directly into Docker image builds: API builds now run unit tests, e2e tests, and OpenAPI validation; web builds now run Vitest and production bundling.
- Decided that post-Stage-7 planning should stay unified under `docs/stages/` rather than creating a separate delivery-stage system, while `docs/delivery/` remains reserved for formal handoff materials.
- Stage 9 audit execution confirmed that the system should be treated as a delivery-simplified baseline rather than a pure placeholder shell; formalization work should therefore focus on lifecycle, integrity, and invalid-operation rules before broader feature expansion.
- Accepted the shared file-backed persistence layer plus Docker-mounted data volume as the Stage 10 persistence baseline for the current release, while deferring a database-backed session model to a later iteration.
- Explicitly deferred real invalid-session expiry handling until the system moves beyond the current mock-session delivery baseline; logout behavior is implemented, but token invalidation is not treated as complete production auth.
- Formalized that workflow rules and event levels must influence alarm escalation behavior in this release, rather than remaining CRUD-only reference records.
- Activated "Strict Prototype Mode" for all future front-end page work: Axure is now the only acceptance standard for UI/UX, pages must be implemented and accepted one by one, and no non-prototype visual or information-architecture improvisation is allowed unless explicitly documented as a minimal deviation.
- Extended "Strict Prototype Mode" to cover native Vue rewrites explicitly: native pages may replace prototype-carried pages, but only if they preserve prototype structure, share a consistent viewport strategy, and pass page-by-page visual acceptance without undocumented drift.
