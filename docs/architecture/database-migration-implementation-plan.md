# 数据库迁移实施计划

## 目标

将当前基于过渡型文件存储的核心业务数据，逐步迁移到 PostgreSQL / TimescaleDB，避免一次性大改导致运行链路失稳，同时保证 `任务 -> 告警 -> 工单` 主闭环优先落稳。

## 输入基线

- [项目 ER 图](C:\codex\uav-platform2\docs\architecture\er-diagram.md)
- [数据库表设计草案](C:\codex\uav-platform2\docs\architecture\database-schema-draft.md)
- [Stage 14 - Business System Implementation](C:\codex\uav-platform2\docs\stages\14-business-system-implementation.md)

## 总体策略

- 采用 **分批迁移**，不做一次性总替换。
- 先迁 **控制面核心表**，再迁 **事务闭环表**，最后迁 **实时/时序表**。
- 每完成一批，都要同时完成：
  - migration 草案
  - repository/service 替换
  - API 回归测试
  - Docker 本机缩量验证
  - 文档更新

## 当前问题

当前仓库中的 [app-store.service.ts](C:\codex\uav-platform2\apps\api\src\common\persistence\app-store.service.ts) 仍承担了大量核心业务数据的持久化职责。它适合交付期演示和过渡验证，但不适合作为正式业务库。

因此迁移的核心不是“把文件换成数据库”这么简单，而是：
- 把实体关系正式化
- 把约束从代码判断迁到数据库约束 + 服务层规则
- 把查询从内存列表遍历迁到结构化查询

## 迁移批次

### 批次 1：组织与权限底座

范围：
- `departments`
- `roles`
- `menus`
- `users`
- `role_menu_bindings`

目标：
- 建立用户、角色、菜单、部门的正式关系
- 为后续真实权限控制和审计落库打底

涉及模块：
- `auth`
- `rbac`
- `org-admin`

退出条件：
- 用户、角色、菜单、部门 CRUD 切换到 PostgreSQL
- 登录后用户与角色信息可从数据库读取
- 权限菜单关系不再依赖文件存储

### 批次 2：资源中心主数据

范围：
- `airports`
- `payloads`
- `pilots`
- `drones`

目标：
- 建立资源主数据底座
- 为任务派发和资源引用校验提供真实数据来源

涉及模块：
- `resource`

退出条件：
- 无人机、机场、负载、飞手 CRUD 切换到 PostgreSQL
- 唯一约束和引用约束生效
- 删除或停用行为受到任务引用关系控制

### 批次 3：航线与任务核心闭环

范围：
- `routes`
- `route_waypoints`
- `flight_tasks`
- `flight_records`

目标：
- 让任务真正建立在航线、资源和人员之上
- 为后续告警、工单、算法提供主链路业务实体

涉及模块：
- `route`
- `flight-task`

退出条件：
- 航线和任务管理切换到 PostgreSQL
- 任务状态机与资源关联真实可校验
- 飞行记录可按任务和无人机回查

### 批次 4：告警与工单闭环

范围：
- `event_levels`
- `workflow_rules`
- `workflow_templates`
- `alarm_events`
- `work_orders`

目标：
- 把 `任务 -> 告警 -> 工单` 闭环真正落库
- 让 workflow/event level 对业务流转产生真实影响

涉及模块：
- `alarm`
- `work-order`
- `workflow`

退出条件：
- 告警核实、升级、关闭全部切换到 PostgreSQL
- 工单创建、办理、办结全部切换到 PostgreSQL
- 规则匹配与 SLA 元数据真实入库

### 批次 5：算法与媒体

范围：
- `algorithms`
- `algorithm_runs`
- `media_assets`

目标：
- 让算法运行和媒体索引具备正式关系
- 为后续独立媒体服务和算法服务保留边界

涉及模块：
- `algorithm`
- `media`

退出条件：
- 算法仓库与算法运行切换到 PostgreSQL
- 媒体索引切换到 PostgreSQL
- 告警、任务、算法、媒体的引用关系可追溯

### 批次 6：实时状态与时序数据

范围：
- `drone_live_states`
- `telemetry_track_points`
- `event_replay_records`
- `audit_logs`

目标：
- 把实时热点状态与轨迹历史从过渡型存储抽离
- 为 TimescaleDB / 事件回放打基础

涉及模块：
- `ingest`
- `realtime`
- `events`
- `audit`

退出条件：
- 实时状态可从数据库/Timescale 读取
- 轨迹可按时间窗查询
- 事件回放与审计日志具备正式落库能力

## 每批统一执行步骤

1. 确认批次范围内实体和关系
2. 生成 migration 草案
3. 为对应模块新增 repository / data-access 层
4. 替换 service 中对 `app-store.service.ts` 的依赖
5. 保持现有 REST 路径不大改
6. 补 unit / integration / e2e
7. 在 Docker 本机环境做缩量回归
8. 更新文档和状态记录

## 风险控制

### 风险 1：一次替换过大

应对：
- 严格按批次推进
- 每批只替换明确模块，不跨批混改

### 风险 2：前端联调同时变化太大

应对：
- 后端优先保持现有接口路径稳定
- 前端原生页面重写与后端迁移错峰进行

### 风险 3：本机环境无法代表真实容量

应对：
- 本机只做缩量正确性验证
- 在文档中保留“大规模测试待补充”要求

## 本机验收要求

每一批迁移完成后，至少通过：
- Docker Compose 构建通过
- 模块相关 API 单测通过
- 相关 e2e 通过
- 核心列表页或详情页联调通过
- 数据重启后仍保留

## 建议立即启动的首批任务

建议现在直接开做 **批次 1 + 批次 2 的 migration 草案**，因为：
- 组织权限和资源主数据是后续所有业务闭环的基础
- 这两批相对低风险
- 能尽快把 `auth / admin / resource` 这几条线切到正式数据库路径

## 与 Stage 14 的关系

- Stage 14 仍是统一执行入口。
- 本文档是 Stage 14 中“Real business backend”这条执行线的具体落地方案。
- 后续每一批实际开始实施时，都应在 Stage 14 文档和 `docs/status/current.md` 中同步记录状态。
