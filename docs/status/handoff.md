# Handoff

## Resume points

1. Use `docker compose ps` to confirm the current stack is still running.
2. Review `docs/status/current.md` for the active phase and `docs/status/test-log.md` for the latest green checks.
3. Treat `docs/stages/01-foundation.md` through `docs/stages/13-delivery-handover.md` as the completed delivery chain unless a new release cycle starts.
4. If newly created Docker containers ever stall in `Created` again, restart Docker Desktop first; this resolved the runtime deadlock during Stage 12 acceptance.
   Detailed runbook: `docs/delivery/07-Docker运行时异常处理.md`
5. Treat system-admin CRUD, resource-center CRUD, route/task lifecycle rules, alarm/work-order closure, workflow-rule-aware escalation, and algorithm lifecycle rules as part of the accepted delivery baseline.
6. Persistence wiring is now in the API codebase via `src/common/persistence/app-store.service.ts`, and restart persistence has been re-verified in the running Docker environment.
7. Front-end dependency trimming and route-level chunking are already part of the accepted baseline; keep this lean baseline unless a later UI change requires a larger library footprint.
8. The current login page in `apps/web/src/modules/auth/LoginPage.vue` is aligned to the Axure login prototype and should remain the visual baseline for future prototype-driven page refinement.
9. Use `docs/delivery/` and `docs/user-guide/` as the handover package for deployment, operations, demo, training, and release communication.
10. Strict Prototype Mode is now the mandatory front-end execution mode. Before implementing or accepting any page, read `docs/prototype/strict-prototype-mode.md` and follow its one-page-at-a-time acceptance process.
11. Do not treat a page as done because it is structurally similar; in the current phase, prototype consistency is the only valid UI acceptance standard.
12. Login plus all active post-login routes now render from confirmed Axure page files; avoid reintroducing a custom global shell unless the prototype branch itself requires it.
