# Next Actions

## 当前阶段

- 当前执行阶段：Stage 14 执行中
- 已完成阶段：Stage 1 至 Stage 13 已闭环，当前仓库以交付基线为起点继续推进业务系统化
- 总计划入口：`docs/stages/14-business-system-implementation.md`
- 执行约束入口：`docs/delivery/08-Docker执行约束.md`
- 约束入口：`docs/prototype/strict-prototype-mode.md`
- 原子任务分拆：`docs/status/execution-breakdown.md`
- 当前自动执行口径：先完成 Docker 验证；页组人工验收由用户后续补做，不作为自动执行 blocker
- 当前自动执行结果：仓库内可由 Docker 独立完成的规划任务已执行完毕；剩余 `OPS-P2-01` 与 `INT-P2-01` 依赖外部条件，当前应按 `blocked` 管理

## 任务状态约定

- `planned`：已确认要做，但尚未进入当前执行
- `in_progress`：已进入当前执行主线
- `blocked`：因外部依赖或环境条件暂时无法推进
- `done`：已达到完成标准，并应同步更新状态与验证记录

## P0 当前主线

### FE-P0-01

- 状态：`done`
- 目标：原生替换飞行任务页组
- 当前事实：全部 `/flight/*` 相关路由已切到原生壳层路径，其中 `任务管理`、`航线管理` 已有专用原生页，其余飞行页由 `FlightPrototypePage` 原生承载；Docker 验证已完成，页组级 Axure 人工验收由用户后续补做
- 完成标准：飞行任务页组代码落地并完成 Docker 验证；人工验收事项已明确记录且不阻断后续自动执行
- 依赖：`docs/prototype/strict-prototype-mode.md`、`apps/web/src/core/prototype.ts`、当前共享壳层和权限导航基线
- 验证方式：`docker compose build web`、关键路由访问验证、逐页对照 Axure 原型人工确认
- 关联文档：`docs/stages/14-business-system-implementation.md`、`docs/prototype/strict-prototype-mode.md`

### FE-P0-02

- 状态：`done`
- 目标：原生替换告警/工单页组
- 当前事实：全部 `/alarms*` 与 `/work-orders*` 相关路由已切到原生壳层路径，并由 `AlarmPrototypePage` 原生承载；Docker 验证已完成，页组级 Axure 人工验收由用户后续补做
- 完成标准：告警/工单页组代码落地并完成 Docker 验证；人工验收事项已明确记录且不阻断后续自动执行
- 依赖：`docs/prototype/strict-prototype-mode.md`、现有告警/工单 API 与交付基线规则
- 验证方式：`docker compose build web`、关键路由访问验证、逐页对照 Axure 原型人工确认
- 关联文档：`docs/stages/14-business-system-implementation.md`、`docs/status/test-log.md`

### BE-P0-01

- 状态：`done`
- 目标：启用 PostgreSQL 批次 1
- 当前事实：`001_batch1_identity.sql` 已补齐默认 seed，`auth`、`rbac`、`org-admin` 已切到 PostgreSQL accepted path，登录会话和菜单权限关系已从数据库读取，并已通过 Docker 内 `postgres` 驱动 e2e 验证
- 完成标准：`auth`、`rbac`、`org-admin` 模块的核心读取与写入切到 PostgreSQL accepted path，组织、角色、菜单、用户、角色菜单绑定不再依赖文件存储
- 依赖：`docs/architecture/database-migration-implementation-plan.md`、`docs/architecture/database-schema-draft.md`、`apps/api/src/database/run-migrations.ts`
- 验证方式：migration 执行、模块相关单测/e2e、`docker compose build api`、重启后数据保留验证
- 关联文档：`docs/architecture/database-migration-implementation-plan.md`、`docs/architecture/database-schema-draft.md`

### BE-P0-02

- 状态：`done`
- 目标：启用 PostgreSQL 批次 2
- 当前事实：`002_batch2_resource.sql` 已补齐默认 seed 并修正主键长度与现有 repository 生成规则的兼容性；当前 Docker 内 `postgres` 驱动 e2e 已验证资源链路可运行，资源主数据的 CRUD、唯一性与引用约束均已通过 accepted 路径验证
- 完成标准：机场、无人机、负载、飞手主数据切到 PostgreSQL，唯一性与引用约束在数据库路径上生效，并已形成专项验证和状态记录
- 依赖：BE-P0-01、`docs/architecture/database-migration-implementation-plan.md`
- 验证方式：migration 执行、资源相关单测/e2e、`docker compose build api`、重启后数据保留验证
- 关联文档：`docs/architecture/database-migration-implementation-plan.md`、`docs/status/test-log.md`

### QA-P0-01

- 状态：`in_progress`
- 目标：维持主链路回归绿色
- 当前事实：当前仓库已具备 `task -> alarm -> work-order`、web build、OpenAPI validate、Docker runtime smoke 的交付基线验证记录；2026-03-24 已重新通过 Docker-only `web` 构建，并在容器内跑通 7 条 Vitest 用例；同日也已通过 `postgres`、`redis`、`redpanda` 组合驱动下的 API Docker e2e 与专项 smoke 验证；前端人工验收已明确后置，不阻断自动执行
- 完成标准：每完成一个 P0 条目，都补齐对应回归结果并同步记录到状态/测试文档
- 依赖：所有 P0 实施项、`docs/status/test-log.md`
- 验证方式：`docker compose build web`、`docker compose build api`、相关 e2e/单测、OpenAPI 校验、Docker runtime smoke
- 关联文档：`docs/status/test-log.md`、`docs/status/current.md`

## P1 后续主线

### FE-P1-01

- 状态：`done`
- 目标：原生替换资源中心页组
- 当前事实：`/resources*` 页面已全部切到原生壳层路径，并由 `ResourcePrototypePage` 原生承载；Docker 内 build/test 已覆盖资源中心路由，Axure 人工验收由用户后续补做
- 完成标准：资源中心概览、无人机、机场、负载、飞手页面完成原生壳层替换并通过 Docker 验证；人工验收事项已明确后置
- 依赖：FE-P0-01、FE-P0-02、`docs/prototype/strict-prototype-mode.md`
- 验证方式：`docker compose build web`、关键路由访问验证、逐页人工对照原型
- 关联文档：`docs/stages/14-business-system-implementation.md`

### FE-P1-02

- 状态：`done`
- 目标：原生替换系统管理 / workflow / algorithm 页组
- 当前事实：`/admin*`、`/workflow*`、`/algorithm*` 页面已全部切到原生壳层路径，并分别由 `AdminPrototypePage`、`WorkflowPrototypePage`、`AlgorithmPrototypePage` 原生承载；Docker 内 build/test 已覆盖相关代表路由，Axure 人工验收由用户后续补做
- 完成标准：系统管理、工单设置、算法中心相关页面完成原生壳层替换并通过 Docker 验证；人工验收事项已明确后置
- 依赖：FE-P1-01、`docs/prototype/strict-prototype-mode.md`
- 验证方式：`docker compose build web`、关键路由访问验证、逐页人工对照原型
- 关联文档：`docs/stages/14-business-system-implementation.md`

### BE-P1-01

- 状态：`done`
- 目标：推进 PostgreSQL 批次 3/4
- 当前事实：`003_batch3_route_task.sql` 与 `004_batch4_alarm_workflow.sql` 已加入 migration 入口；`route`、`flight-task`、`workflow`、`alarm`、`work-order` 已完成 PostgreSQL repository/service 切换，并通过 Docker 内 `postgres` 驱动 e2e
- 完成标准：航线、任务、告警、工单、流程规则主闭环切到 PostgreSQL，并维持 `task -> alarm -> work-order` 链路可回归；当前自动执行已可继续推进批次 5/6
- 依赖：BE-P0-01、BE-P0-02、既有业务规则 formalization 基线
- 验证方式：模块回归、端到端链路验证、`docker compose build api`、重启后数据保留验证
- 关联文档：`docs/architecture/database-migration-implementation-plan.md`、`docs/stages/14-business-system-implementation.md`

### BE-P1-02

- 状态：`done`
- 目标：推进 PostgreSQL 批次 5/6
- 当前事实：`algorithm`、`media`、`ingest`、`realtime`、`events`、`audit` 已完成 PostgreSQL repository/service 切换；`005_batch5_algorithm_media.sql` 与 `006_batch6_realtime_audit.sql` 已加入 migration 入口，并通过 Docker 内 `postgres` 驱动 e2e
- 完成标准：算法、媒体、实时状态、事件回放、审计能力切到 PostgreSQL / Timescale 方向的正式持久化路径；当前批次已完成 PostgreSQL accepted path 的实现与验证
- 依赖：BE-P1-01、`docs/architecture/scale-out-foundation.md`
- 验证方式：模块回归、OpenAPI 校验、`docker compose build api`、缩量本地验证记录
- 关联文档：`docs/architecture/database-migration-implementation-plan.md`、`docs/architecture/scale-out-foundation.md`

## P2 延后事项

### ARCH-P2-01

- 状态：`done`
- 目标：落地 Redis / Timescale / queue-backed event bus
- 当前事实：`HOT_STATE_DRIVER=redis`、`EVENT_BUS_DRIVER=redpanda` 已接入正式代码路径；`telemetry_track_points` 已迁移为 Timescale hypertable；Docker 内已通过 `postgres + redis + redpanda` 组合 e2e 与专项 smoke
- 完成标准：热状态、时序数据、事件总线具备正式后端实现，并保持现有 API 边界稳定；Docker-only 缩量验证已形成记录
- 依赖：BE-P1-02、`docs/architecture/scale-out-foundation.md`
- 验证方式：缩量本地验证、接口稳定性验证、后续专项压测记录
- 关联文档：`docs/architecture/scale-out-foundation.md`

### OPS-P2-01

- 状态：`blocked`
- 目标：完成大规模压测与机队级验证
- 当前事实：当前仓库与 Docker 栈只完成缩量结构验证；仓库中没有现成的机队级压测环境、容量基线或外部资源配额，当前结果不能直接外推为大规模结论
- 完成标准：形成适用于更高事件量与更大设备规模的专项验证结果，并有专用容量环境、压测方案、结果归档与恢复验证
- 依赖：ARCH-P2-01、目标环境与容量方案明确
- 验证方式：专项压测、容量与恢复测试、结果归档
- 关联文档：`docs/architecture/scale-out-foundation.md`、`docs/status/test-log.md`

### INT-P2-01

- 状态：`blocked`
- 目标：接入真机、真实地图、真实算法服务
- 当前事实：当前仓库没有真机 SDK/连接器、地图供应方凭据与实现、外部算法服务端点与联调环境；这些能力仍属于明确延期范围，不属于当前 accepted runtime baseline
- 完成标准：真实设备、地图能力和算法服务接入路径明确并完成相应联调验证，同时具备供应方条件、凭据、回退方案与运维约束
- 依赖：P0/P1 核心业务基线稳定、外部接口和供应方条件具备
- 验证方式：集成联调、专项验收、运维与回退方案验证
- 关联文档：`docs/delivery/06-版本发布说明.md`、`docs/stages/14-business-system-implementation.md`
