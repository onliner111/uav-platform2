# Stage 5 - Alarm Workflow

## Goal

Implement alarm handling and work-order processing.

## Prototype pages

告警中心, 告警核实, 告警查看, 工单中心, 全部工单, 待我办理, 查看详情, 我已办理, 工单规则, 超时设置, 流程设置, 新增流程, 事件等级说明

## API scope

Alarm, verification, work-order, workflow definition, timeout rule.

## Data model

AlarmEvent, AlarmVerification, WorkOrder, WorkflowDefinition, TimeoutRule.

## Task breakdown

- Alarm center list/detail
- Verification and disposition flow
- Work-order assignment and completion

## Test checklist

- Alarm-to-work-order transition
- Workflow settings validation

## Definition of done

Alarms can be reviewed, escalated, assigned, and closed through work orders.

## Current risks

Escalation rules may need refinement after business review.

