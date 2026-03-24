# Stage 11 - Core Business Rule Formalization

## Goal

Replace simplified button-driven or record-only behavior with formal business rules across the core operational modules.

## Prototype pages

Flight task, route, alarm center, work-order center, workflow rules, and algorithm center.

## API scope

Route, flight-task, alarm, work-order, workflow, and algorithm endpoints.

## Data model

Routes, flight tasks, alarms, work orders, workflow templates, workflow rules, event levels, algorithms, and algorithm runs.

## Task breakdown

- Formalize route-to-task dependency rules
- Formalize flight-task state transitions and invalid transition handling
- Formalize alarm verification, escalation, and duplicate-escalation rules
- Formalize work-order progression rules and completion conditions
- Connect workflow rules and event levels to actual flow behavior
- Formalize algorithm and algorithm-run lifecycle rules
- Improve business feedback messages for success, invalid operation, and conflict states

## Must-upgrade focus areas

- direct alarm escalation without rule awareness
- task status changes without lifecycle preconditions
- record deletion without related-entity checks
- algorithm-run status progression without algorithm availability checks
- workflow records that do not yet influence actual business flow

## Inputs

- [Stage 10 - Data and Permission Formalization](C:\codex\uav-platform2\docs\stages\10-data-permission-formalization.md)
- [Stage 08 - Delivery Planning](C:\codex\uav-platform2\docs\stages\08-delivery-planning.md)

## Detailed checklist

- [x] route deletion/update rules defined
- [x] task lifecycle rules defined
- [x] invalid task transition behavior defined
- [x] alarm verification rules defined
- [x] alarm escalation preconditions defined
- [x] work-order completion rules defined
- [x] workflow rules linked to actual business behavior
- [x] event levels linked to SLA/escalation behavior
- [x] algorithm lifecycle rules defined
- [x] algorithm-run lifecycle rules defined
- [x] operator feedback messages normalized

## Outputs

- business state-machine baseline
- module-specific rule set
- cross-module flow rules
- acceptance-ready flow behavior definitions

## Stage result

- Route, task, alarm, work-order, workflow, and algorithm modules now reject invalid lifecycle operations with explicit conflict feedback
- Alarm escalation now depends on prior verification plus enabled workflow-rule matching
- Event levels now contribute SLA metadata to generated work orders
- Completing a work order now closes the linked alarm, providing an explicit end-to-end business loop
- Algorithm rename and availability rules now propagate correctly into algorithm runs

## Test checklist

- State-machine tests
- Conflict and invalid-transition tests
- Cross-module flow tests
- Alarm-to-work-order-to-completion regression tests
- Workflow-rule impact validation

## Definition of done

Core business flows behave according to explicit rules rather than only UI triggers, and critical operations fail safely with clear feedback when preconditions are not met.

## Exit criteria

When business-rule formalization passes regression and acceptance checks, proceed automatically to Stage 12.

## Auto-advance rule

If lifecycle, escalation, rule-linkage, and invalid-operation behavior are all explicitly implemented or formally deferred, mark Stage 11 complete and start Stage 12.

## Current risks

There is a risk of leaving workflow and algorithm modules at the “record-management” level if rule linkage is not explicitly completed in this stage.

## Status

Completed on 2026-03-23; Stage 12 deployment/runtime acceptance is now the active stage.
