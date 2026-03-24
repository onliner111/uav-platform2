# 数据库表设计草案

## 说明

- 本文档基于 [项目 ER 图](C:\codex\uav-platform2\docs\architecture\er-diagram.md) 和当前业务模块边界整理。
- 目标是为后续 PostgreSQL / TimescaleDB 落库提供统一草案，便于前后端、接口、迁移脚本和测试一起对齐。
- 当前文档描述的是 **推荐表结构方向**，不是最终迁移文件；实际实现时可按模块逐步落地。
- 命名采用：
  - 主数据、事务数据使用 PostgreSQL 关系表
  - 高频轨迹与时序数据优先按 TimescaleDB hypertable 设计

## 建模原则

- 所有核心业务表统一包含：
  - `id`
  - `created_at`
  - `updated_at`
- 软删除默认不作为首版强制方案，优先通过状态字段和引用约束控制删除。
- 所有跨模块关系优先使用显式外键或等价约束，不允许仅靠字符串松散引用。
- 所有“列表查询页”对应的主表必须具备：
  - 主键索引
  - 常用状态索引
  - 时间倒序查询索引
  - 高频唯一字段唯一约束

## 一、组织与权限

### `departments`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 部门主键 |
| `name` | varchar(100) | UNIQUE NOT NULL | 部门名称 |
| `manager_name` | varchar(50) | NULL | 负责人名称 |
| `status` | varchar(20) | NOT NULL DEFAULT 'active' | 状态 |
| `created_at` | timestamptz | NOT NULL | 创建时间 |
| `updated_at` | timestamptz | NOT NULL | 更新时间 |

建议索引：
- `uq_departments_name`
- `idx_departments_status`

### `roles`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 角色主键 |
| `name` | varchar(100) | UNIQUE NOT NULL | 角色名称 |
| `scope` | varchar(50) | NOT NULL | 权限范围 |
| `description` | text | NULL | 备注 |
| `created_at` | timestamptz | NOT NULL | 创建时间 |
| `updated_at` | timestamptz | NOT NULL | 更新时间 |

### `menus`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 菜单主键 |
| `name` | varchar(100) | NOT NULL | 菜单名称 |
| `permission_key` | varchar(100) | UNIQUE NOT NULL | 权限标识 |
| `path` | varchar(255) | NULL | 路由路径 |
| `parent_id` | uuid / varchar(36) | FK NULL | 父级菜单 |
| `sort_order` | int | NOT NULL DEFAULT 0 | 排序 |

### `users`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 用户主键 |
| `username` | varchar(100) | UNIQUE NOT NULL | 登录账号 |
| `display_name` | varchar(100) | NOT NULL | 显示名称 |
| `password_hash` | varchar(255) | NOT NULL | 密码摘要 |
| `department_id` | uuid / varchar(36) | FK NOT NULL | 所属部门 |
| `role_id` | uuid / varchar(36) | FK NOT NULL | 所属角色 |
| `status` | varchar(20) | NOT NULL | active / locked / disabled |
| `last_login_at` | timestamptz | NULL | 最近登录时间 |
| `created_at` | timestamptz | NOT NULL | 创建时间 |
| `updated_at` | timestamptz | NOT NULL | 更新时间 |

建议索引：
- `uq_users_username`
- `idx_users_department_id`
- `idx_users_role_id`
- `idx_users_status`

### `role_menu_bindings`

用于角色授权菜单。

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `role_id` | uuid / varchar(36) | PK, FK | 角色 |
| `menu_id` | uuid / varchar(36) | PK, FK | 菜单 |
| `created_at` | timestamptz | NOT NULL | 创建时间 |

## 二、资源中心

### `airports`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 机场主键 |
| `name` | varchar(100) | UNIQUE NOT NULL | 机场名称 |
| `city` | varchar(100) | NOT NULL | 城市 |
| `pads` | int | NOT NULL DEFAULT 0 | 机位数 |
| `longitude` | numeric(10,6) | NULL | 经度 |
| `latitude` | numeric(10,6) | NULL | 纬度 |
| `status` | varchar(20) | NOT NULL DEFAULT 'active' | 状态 |
| `created_at` | timestamptz | NOT NULL | 创建时间 |
| `updated_at` | timestamptz | NOT NULL | 更新时间 |

### `payloads`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 负载主键 |
| `name` | varchar(100) | UNIQUE NOT NULL | 名称 |
| `type` | varchar(50) | NOT NULL | 负载类型 |
| `stock` | int | NOT NULL DEFAULT 0 | 库存 |
| `status` | varchar(20) | NOT NULL DEFAULT 'active' | 状态 |
| `created_at` | timestamptz | NOT NULL | 创建时间 |
| `updated_at` | timestamptz | NOT NULL | 更新时间 |

### `pilots`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 飞手主键 |
| `name` | varchar(100) | UNIQUE NOT NULL | 姓名 |
| `level` | varchar(50) | NOT NULL | 等级 |
| `status` | varchar(20) | NOT NULL | on-duty / training / offline |
| `phone` | varchar(30) | NULL | 联系方式 |
| `created_at` | timestamptz | NOT NULL | 创建时间 |
| `updated_at` | timestamptz | NOT NULL | 更新时间 |

### `drones`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 无人机主键 |
| `code` | varchar(100) | UNIQUE NOT NULL | 设备编码 |
| `model` | varchar(100) | NOT NULL | 机型 |
| `airport_id` | uuid / varchar(36) | FK NOT NULL | 所属机场 |
| `payload_id` | uuid / varchar(36) | FK NULL | 当前挂载负载 |
| `status` | varchar(20) | NOT NULL | online / maintenance / offline |
| `serial_number` | varchar(100) | UNIQUE NULL | 序列号 |
| `created_at` | timestamptz | NOT NULL | 创建时间 |
| `updated_at` | timestamptz | NOT NULL | 更新时间 |

建议索引：
- `uq_drones_code`
- `uq_drones_serial_number`
- `idx_drones_airport_id`
- `idx_drones_payload_id`
- `idx_drones_status`

## 三、航线与飞行任务

### `routes`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 航线主键 |
| `name` | varchar(100) | UNIQUE NOT NULL | 航线名称 |
| `shape` | varchar(20) | NOT NULL | 点状/面状/环状 |
| `waypoint_count` | int | NOT NULL DEFAULT 0 | 航点数 |
| `status` | varchar(20) | NOT NULL DEFAULT 'draft' | 状态 |
| `created_at` | timestamptz | NOT NULL | 创建时间 |
| `updated_at` | timestamptz | NOT NULL | 更新时间 |

### `route_waypoints`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 航点主键 |
| `route_id` | uuid / varchar(36) | FK NOT NULL | 航线 |
| `seq_no` | int | NOT NULL | 序号 |
| `longitude` | numeric(10,6) | NOT NULL | 经度 |
| `latitude` | numeric(10,6) | NOT NULL | 纬度 |
| `altitude` | numeric(8,2) | NOT NULL | 高度 |
| `action` | varchar(50) | NULL | 动作 |

建议约束：
- `UNIQUE(route_id, seq_no)`

### `flight_tasks`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 任务主键 |
| `name` | varchar(100) | NOT NULL | 任务名称 |
| `route_id` | uuid / varchar(36) | FK NOT NULL | 关联航线 |
| `drone_id` | uuid / varchar(36) | FK NOT NULL | 执行无人机 |
| `airport_id` | uuid / varchar(36) | FK NOT NULL | 起飞机场 |
| `pilot_id` | uuid / varchar(36) | FK NULL | 执行飞手 |
| `status` | varchar(20) | NOT NULL | pending / running / completed / cancelled |
| `scheduled_at` | timestamptz | NULL | 计划执行时间 |
| `started_at` | timestamptz | NULL | 实际开始时间 |
| `ended_at` | timestamptz | NULL | 实际结束时间 |
| `created_by_user_id` | uuid / varchar(36) | FK NOT NULL | 创建人 |
| `created_at` | timestamptz | NOT NULL | 创建时间 |
| `updated_at` | timestamptz | NOT NULL | 更新时间 |

建议索引：
- `idx_flight_tasks_route_id`
- `idx_flight_tasks_drone_id`
- `idx_flight_tasks_airport_id`
- `idx_flight_tasks_pilot_id`
- `idx_flight_tasks_status`
- `idx_flight_tasks_scheduled_at`

### `flight_records`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 飞行记录主键 |
| `task_id` | uuid / varchar(36) | FK NOT NULL | 关联任务 |
| `drone_id` | uuid / varchar(36) | FK NOT NULL | 关联无人机 |
| `started_at` | timestamptz | NOT NULL | 开始时间 |
| `ended_at` | timestamptz | NULL | 结束时间 |
| `result` | varchar(50) | NULL | 结果 |
| `distance_km` | numeric(10,2) | NULL | 飞行距离 |
| `duration_minutes` | int | NULL | 时长 |
| `created_at` | timestamptz | NOT NULL | 创建时间 |

## 四、告警与工单

### `event_levels`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 事件等级主键 |
| `name` | varchar(100) | UNIQUE NOT NULL | 名称 |
| `severity` | int | NOT NULL | 严重级别 |
| `timeout_minutes` | int | NOT NULL | 响应时限 |
| `created_at` | timestamptz | NOT NULL | 创建时间 |
| `updated_at` | timestamptz | NOT NULL | 更新时间 |

### `workflow_rules`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 规则主键 |
| `name` | varchar(100) | UNIQUE NOT NULL | 规则名称 |
| `target` | varchar(100) | NOT NULL | 适用目标 |
| `enabled` | boolean | NOT NULL DEFAULT true | 是否启用 |
| `condition_json` | jsonb | NOT NULL | 匹配条件 |
| `created_at` | timestamptz | NOT NULL | 创建时间 |
| `updated_at` | timestamptz | NOT NULL | 更新时间 |

### `workflow_templates`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 模板主键 |
| `name` | varchar(100) | UNIQUE NOT NULL | 流程模板名称 |
| `steps` | int | NOT NULL | 步骤数 |
| `timeout_minutes` | int | NOT NULL | 时限 |
| `definition_json` | jsonb | NOT NULL | 流程定义 |
| `created_at` | timestamptz | NOT NULL | 创建时间 |
| `updated_at` | timestamptz | NOT NULL | 更新时间 |

### `alarm_events`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 告警主键 |
| `task_id` | uuid / varchar(36) | FK NULL | 来源任务 |
| `drone_id` | uuid / varchar(36) | FK NULL | 来源无人机 |
| `algorithm_run_id` | uuid / varchar(36) | FK NULL | 来源算法运行 |
| `event_level_id` | uuid / varchar(36) | FK NOT NULL | 事件等级 |
| `workflow_rule_id` | uuid / varchar(36) | FK NULL | 匹配规则 |
| `title` | varchar(200) | NOT NULL | 告警标题 |
| `status` | varchar(20) | NOT NULL | pending / verified / escalated / closed |
| `verified_by_user_id` | uuid / varchar(36) | FK NULL | 核实人 |
| `verified_at` | timestamptz | NULL | 核实时间 |
| `raised_at` | timestamptz | NOT NULL | 触发时间 |
| `closed_at` | timestamptz | NULL | 关闭时间 |
| `payload_json` | jsonb | NULL | 原始告警内容 |
| `created_at` | timestamptz | NOT NULL | 创建时间 |
| `updated_at` | timestamptz | NOT NULL | 更新时间 |

建议索引：
- `idx_alarm_events_task_id`
- `idx_alarm_events_drone_id`
- `idx_alarm_events_status`
- `idx_alarm_events_raised_at`
- `idx_alarm_events_event_level_id`

### `work_orders`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 工单主键 |
| `alarm_id` | uuid / varchar(36) | FK UNIQUE NOT NULL | 来源告警 |
| `task_id` | uuid / varchar(36) | FK NULL | 关联任务 |
| `template_id` | uuid / varchar(36) | FK NULL | 流程模板 |
| `assignee_user_id` | uuid / varchar(36) | FK NULL | 当前办理人 |
| `status` | varchar(20) | NOT NULL | 待处理/处理中/已完成/已关闭 |
| `sla_due_at` | timestamptz | NULL | SLA 到期时间 |
| `completed_at` | timestamptz | NULL | 办结时间 |
| `created_at` | timestamptz | NOT NULL | 创建时间 |
| `updated_at` | timestamptz | NOT NULL | 更新时间 |

建议索引：
- `uq_work_orders_alarm_id`
- `idx_work_orders_task_id`
- `idx_work_orders_assignee_user_id`
- `idx_work_orders_status`
- `idx_work_orders_sla_due_at`

## 五、算法与媒体

### `algorithms`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 算法主键 |
| `name` | varchar(100) | UNIQUE NOT NULL | 名称 |
| `version` | varchar(50) | NOT NULL | 版本号 |
| `status` | varchar(20) | NOT NULL | 已发布/测试中/停用 |
| `provider_key` | varchar(100) | NULL | provider 标识 |
| `created_at` | timestamptz | NOT NULL | 创建时间 |
| `updated_at` | timestamptz | NOT NULL | 更新时间 |

### `algorithm_runs`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 运行实例主键 |
| `algorithm_id` | uuid / varchar(36) | FK NOT NULL | 关联算法 |
| `task_id` | uuid / varchar(36) | FK NULL | 关联任务 |
| `drone_id` | uuid / varchar(36) | FK NULL | 来源无人机 |
| `scenario` | varchar(100) | NOT NULL | 场景 |
| `status` | varchar(20) | NOT NULL | 待执行/运行中/已完成/失败 |
| `result_summary` | text | NULL | 结果摘要 |
| `started_at` | timestamptz | NULL | 开始时间 |
| `ended_at` | timestamptz | NULL | 结束时间 |
| `created_at` | timestamptz | NOT NULL | 创建时间 |
| `updated_at` | timestamptz | NOT NULL | 更新时间 |

### `media_assets`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 媒体资产主键 |
| `drone_id` | uuid / varchar(36) | FK NOT NULL | 来源无人机 |
| `task_id` | uuid / varchar(36) | FK NULL | 关联任务 |
| `alarm_id` | uuid / varchar(36) | FK NULL | 关联告警 |
| `algorithm_run_id` | uuid / varchar(36) | FK NULL | 来源算法运行 |
| `type` | varchar(20) | NOT NULL | image / video |
| `bucket` | varchar(100) | NOT NULL | MinIO bucket |
| `object_key` | varchar(255) | UNIQUE NOT NULL | 对象键 |
| `url` | text | NOT NULL | 访问地址 |
| `captured_at` | timestamptz | NOT NULL | 采集时间 |
| `status` | varchar(20) | NOT NULL | indexed / processing / archived |
| `created_at` | timestamptz | NOT NULL | 创建时间 |

建议索引：
- `uq_media_assets_object_key`
- `idx_media_assets_drone_id`
- `idx_media_assets_task_id`
- `idx_media_assets_alarm_id`
- `idx_media_assets_captured_at`

## 六、实时状态与时序数据

### `drone_live_states`

热点状态表，始终只保留每架无人机的最新状态。

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `drone_id` | uuid / varchar(36) | PK, FK | 无人机 |
| `task_id` | uuid / varchar(36) | FK NULL | 当前任务 |
| `online` | boolean | NOT NULL | 在线状态 |
| `battery` | int | NOT NULL | 电量 |
| `speed` | numeric(8,2) | NOT NULL | 速度 |
| `heading` | numeric(8,2) | NOT NULL | 朝向 |
| `signal` | int | NOT NULL | 信号 |
| `longitude` | numeric(10,6) | NOT NULL | 经度 |
| `latitude` | numeric(10,6) | NOT NULL | 纬度 |
| `altitude` | numeric(8,2) | NOT NULL | 高度 |
| `reported_at` | timestamptz | NOT NULL | 上报时间 |
| `updated_at` | timestamptz | NOT NULL | 更新时间 |

建议索引：
- `idx_drone_live_states_task_id`
- `idx_drone_live_states_online`
- `idx_drone_live_states_reported_at`

### `telemetry_track_points`

建议使用 TimescaleDB hypertable，时间列为 `reported_at`。

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | bigint / uuid | PK | 轨迹点主键 |
| `drone_id` | uuid / varchar(36) | FK NOT NULL | 无人机 |
| `task_id` | uuid / varchar(36) | FK NULL | 任务 |
| `reported_at` | timestamptz | NOT NULL | 轨迹时间 |
| `battery` | int | NOT NULL | 电量 |
| `speed` | numeric(8,2) | NOT NULL | 速度 |
| `heading` | numeric(8,2) | NOT NULL | 朝向 |
| `signal` | int | NOT NULL | 信号 |
| `longitude` | numeric(10,6) | NOT NULL | 经度 |
| `latitude` | numeric(10,6) | NOT NULL | 纬度 |
| `altitude` | numeric(8,2) | NOT NULL | 高度 |

建议索引：
- `idx_telemetry_track_points_drone_id_reported_at`
- `idx_telemetry_track_points_task_id_reported_at`

## 七、事件回放与审计

### `event_replay_records`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 事件主键 |
| `topic` | varchar(100) | NOT NULL | 事件主题 |
| `type` | varchar(100) | NOT NULL | 事件类型 |
| `source` | varchar(100) | NOT NULL | 来源服务 |
| `entity_id` | varchar(36) | NULL | 业务实体 ID |
| `timestamp` | timestamptz | NOT NULL | 事件时间 |
| `payload_json` | jsonb | NOT NULL | 事件载荷 |

建议索引：
- `idx_event_replay_records_topic_timestamp`
- `idx_event_replay_records_entity_id_timestamp`

### `audit_logs`

| 字段 | 类型建议 | 约束 | 说明 |
|---|---|---|---|
| `id` | uuid / varchar(36) | PK | 审计日志主键 |
| `operator_user_id` | uuid / varchar(36) | FK NULL | 操作人 |
| `action` | varchar(200) | NOT NULL | 动作 |
| `target_type` | varchar(100) | NOT NULL | 目标类型 |
| `target_id` | varchar(36) | NULL | 目标实体 |
| `content_json` | jsonb | NULL | 审计内容 |
| `created_at` | timestamptz | NOT NULL | 创建时间 |

建议索引：
- `idx_audit_logs_operator_user_id`
- `idx_audit_logs_target_type_target_id`
- `idx_audit_logs_created_at`

## 八、首版落库优先顺序

建议不要一次性把全部表同时落地，优先顺序如下：

1. `departments`
2. `roles`
3. `menus`
4. `users`
5. `role_menu_bindings`
6. `airports`
7. `payloads`
8. `pilots`
9. `drones`
10. `routes`
11. `route_waypoints`
12. `flight_tasks`
13. `flight_records`
14. `event_levels`
15. `workflow_rules`
16. `workflow_templates`
17. `alarm_events`
18. `work_orders`
19. `algorithms`
20. `algorithm_runs`
21. `media_assets`
22. `drone_live_states`
23. `telemetry_track_points`
24. `event_replay_records`
25. `audit_logs`

## 九、当前实现与草案的差距

- 当前仓库仍保留 `app-store.service.ts` 这类过渡型存储，尚未替换为正式数据库表。
- 当前很多摘要类型仍是面向页面展示，而不是完整实体模型。
- `drone_live_states`、`telemetry_track_points`、`event_replay_records` 目前已在逻辑上存在，但还没有按 TimescaleDB/PostgreSQL 物理落库。
- `media_assets` 目前是媒体索引雏形，后续还需补对象元数据、转码/处理状态和回放维度。

## 十、下一步建议

- 先用本文档把实体和约束定下来，再开始 PostgreSQL migration 草案。
- 先落控制面核心表：用户、资源、航线、任务、告警、工单。
- 实时/时序表在本机环境先做缩量验证，但文档中必须持续保留“后续需要更大规模测试”的说明。
