# Stage 9 - Formalization Audit

## Goal

Turn the Stage 8 delivery assessment into an executable audit checklist so every implemented module is explicitly classified as accepted, must-upgrade, or deferred before additional delivery work proceeds.

## Prototype pages

All currently implemented domains.

## API scope

All current business endpoints, especially those that already expose CRUD or state transitions.

## Data model

All mutable business entities and session/authorization entities.

## Task breakdown

- Review login/session behavior against delivery expectations
- Audit RBAC, menus, users, roles, and admin mutations
- Audit resource CRUD for referential integrity gaps
- Audit route/task behavior against real lifecycle expectations
- Audit alarm/work-order flow against real operational rules
- Audit workflow rules for actual effect versus record-only behavior
- Audit algorithm module for real lifecycle rules versus record-only behavior
- Produce a module checklist with one of three decisions:
  - accepted for current release
  - must upgrade in current release
  - defer to later release

## Expected deliverables

- A module maturity checklist
- A release-scope decision list
- A must-fix list for Stage 10 and Stage 11
- A deferred list for future releases

## Inputs

- [Stage 08 - Delivery Planning](C:\codex\uav-platform2\docs\stages\08-delivery-planning.md)
- [Current Status](C:\codex\uav-platform2\docs\status\current.md)
- [Decision Log](C:\codex\uav-platform2\docs\status\decision-log.md)

## Detailed checklist

- [ ] Login/session module classified
- [ ] System administration module classified
- [ ] Resource center module classified
- [ ] Flight task and route module classified
- [ ] Alarm and work-order module classified
- [ ] Workflow module classified
- [ ] Algorithm module classified
- [ ] Persistence baseline classified
- [ ] Deployment/runtime baseline classified
- [ ] Deferred capabilities list written down
- [ ] Must-upgrade items split between Stage 10 and Stage 11

## Outputs

- audited module classification table
- Stage 10 implementation baseline
- Stage 11 implementation baseline
- future-release deferred list

## Test checklist

- Confirm that every module listed in Stage 8 is classified
- Confirm that no major module remains unreviewed
- Confirm that must-upgrade items are concrete and implementation-ready

## Definition of done

Every active module has a delivery classification and a clear follow-up action. No significant area is still described only in general terms.

## Exit criteria

When the audit checklist is complete and agreed, proceed automatically to Stage 10.

## Auto-advance rule

If every active module has a classification and every must-upgrade item is assigned to Stage 10 or Stage 11, mark Stage 9 complete and start Stage 10 without redefining scope.

## Current risks

There is a risk of classifying modules too optimistically because CRUD exists. Audit decisions must be based on delivery behavior, not just UI presence.
