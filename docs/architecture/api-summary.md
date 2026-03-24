# API 接口摘要

## 说明

本文档用于快速说明当前版本已提供的主要接口分组。完整契约请参考 [C:\codex\uav-platform2\openapi\api.yaml](C:\codex\uav-platform2\openapi\api.yaml)。

## 一、基础接口

- `GET /health`
- `GET /auth/session`
- `POST /auth/login`

## 二、系统首页

- `GET /system/summary`

## 三、系统管理

- `GET /rbac/menus`
- `GET /rbac/roles`
- `POST /rbac/roles`
- `PATCH /rbac/roles/{id}`
- `DELETE /rbac/roles/{id}`
- `GET /org-admin/departments`
- `POST /org-admin/departments`
- `PATCH /org-admin/departments/{id}`
- `DELETE /org-admin/departments/{id}`
- `GET /org-admin/users`
- `POST /org-admin/users`
- `PATCH /org-admin/users/{id}`
- `DELETE /org-admin/users/{id}`
- `GET /org-admin/configs`
- `GET /audit/login-logs`
- `GET /audit/operation-logs`

## 四、资源中心

- `GET /resources/overview`
- `GET /resources/drones`
- `POST /resources/drones`
- `PATCH /resources/drones/{id}`
- `DELETE /resources/drones/{id}`
- `GET /resources/airports`
- `POST /resources/airports`
- `PATCH /resources/airports/{id}`
- `DELETE /resources/airports/{id}`
- `GET /resources/payloads`
- `POST /resources/payloads`
- `PATCH /resources/payloads/{id}`
- `DELETE /resources/payloads/{id}`
- `GET /resources/pilots`
- `POST /resources/pilots`
- `PATCH /resources/pilots/{id}`
- `DELETE /resources/pilots/{id}`

## 五、飞行任务

- `GET /routes`
- `POST /routes`
- `PATCH /routes/{id}`
- `DELETE /routes/{id}`
- `GET /flight-tasks`
- `POST /flight-tasks`
- `PATCH /flight-tasks/{id}`
- `DELETE /flight-tasks/{id}`
- `PATCH /flight-tasks/{id}/status`
- `GET /flight-tasks/records`
- `GET /flight-tasks/media`

## 六、告警与工单

- `GET /alarms`
- `PATCH /alarms/{id}/verify`
- `PATCH /alarms/{id}/escalate`
- `GET /work-orders`
- `PATCH /work-orders/{id}/status`

## 七、流程规则

- `GET /workflow/templates`
- `POST /workflow/templates`
- `PATCH /workflow/templates/{id}`
- `DELETE /workflow/templates/{id}`
- `GET /workflow/rules`
- `POST /workflow/rules`
- `PATCH /workflow/rules/{id}`
- `DELETE /workflow/rules/{id}`
- `GET /workflow/event-levels`
- `POST /workflow/event-levels`
- `PATCH /workflow/event-levels/{id}`
- `DELETE /workflow/event-levels/{id}`

## 八、算法中心

- `GET /algorithms`
- `POST /algorithms`
- `PATCH /algorithms/{id}`
- `DELETE /algorithms/{id}`
- `GET /algorithms/runs`
- `POST /algorithms/runs`
- `PATCH /algorithms/runs/{id}`
- `PATCH /algorithms/runs/{id}/status`
- `DELETE /algorithms/runs/{id}`
