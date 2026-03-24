# Next Actions

## 当前阶段

- 当前执行阶段：Stage 14 执行中
- 已完成阶段：Stage 1 至 Stage 13 已闭环，当前仓库以交付基线为起点继续推进业务系统化
- 总计划入口：`docs/stages/14-business-system-implementation.md`
- 约束入口：`docs/prototype/strict-prototype-mode.md`
- 原子任务分拆：`docs/status/execution-breakdown.md`

## 任务状态约定

- `planned`：已确认要做，但尚未进入当前执行
- `in_progress`：已进入当前执行主线
- `blocked`：因外部依赖或环境条件暂时无法推进
- `done`：已达到完成标准，并应同步更新状态与验证记录

## P0 当前主线

### FE-P0-01

- 状态：`planned`
- 目标：原生替换飞行任务页组
- 当前事实：`/flight/*` 相关路由仍以 `AxureContentPage` 为主承载路径；当前原生运行入口仅明确覆盖登录、共享壳层和 dashboard
- 完成标准：飞行任务、航线管理、一键调飞、飞行控制台、飞行记录及相关查看页逐页完成原生 Vue 替换，并按 Strict Prototype Mode 完成人工验收
- 依赖：`docs/prototype/strict-prototype-mode.md`、`apps/web/src/core/prototype.ts`、当前共享壳层和权限导航基线
- 验证方式：`docker compose build web`、关键路由访问验证、逐页对照 Axure 原型人工确认
- 关联文档：`docs/stages/14-business-system-implementation.md`、`docs/prototype/strict-prototype-mode.md`

### FE-P0-02

- 状态：`planned`
- 目标：原生替换告警/工单页组
- 当前事实：`/alarms*` 与 `/work-orders*` 相关页面仍以原型承载路径为主；后端闭环规则已作为当前交付基线存在
- 完成标准：告警中心、告警核实、告警查看、工单中心及详情/待办/已办页面完成原生替换，不改变现有信息架构和 `alarm -> work-order` 闭环
- 依赖：`docs/prototype/strict-prototype-mode.md`、现有告警/工单 API 与交付基线规则
- 验证方式：`docker compose build web`、关键路由访问验证、逐页对照 Axure 原型人工确认
- 关联文档：`docs/stages/14-business-system-implementation.md`、`docs/status/test-log.md`

### BE-P0-01

- 状态：`planned`
- 目标：启用 PostgreSQL 批次 1
- 当前事实：仓库已有 `PERSISTENCE_DRIVER=postgres` 开关、`DATABASE_URL` 支持和 `001_batch1_identity.sql` migration 入口，但 accepted runtime path 仍默认是 `app-store`
- 完成标准：`auth`、`rbac`、`org-admin` 模块的核心读取与写入切到 PostgreSQL accepted path，组织、角色、菜单、用户、角色菜单绑定不再依赖文件存储
- 依赖：`docs/architecture/database-migration-implementation-plan.md`、`docs/architecture/database-schema-draft.md`、`apps/api/src/database/run-migrations.ts`
- 验证方式：migration 执行、模块相关单测/e2e、`docker compose build api`、重启后数据保留验证
- 关联文档：`docs/architecture/database-migration-implementation-plan.md`、`docs/architecture/database-schema-draft.md`

### BE-P0-02

- 状态：`planned`
- 目标：启用 PostgreSQL 批次 2
- 当前事实：仓库已有 `002_batch2_resource.sql` migration 入口，但 `resource` 模块仍默认依赖 `app-store`
- 完成标准：机场、无人机、负载、飞手主数据切到 PostgreSQL，唯一性与引用约束在数据库路径上生效
- 依赖：BE-P0-01、`docs/architecture/database-migration-implementation-plan.md`
- 验证方式：migration 执行、资源相关单测/e2e、`docker compose build api`、重启后数据保留验证
- 关联文档：`docs/architecture/database-migration-implementation-plan.md`、`docs/status/test-log.md`

### QA-P0-01

- 状态：`in_progress`
- 目标：维持主链路回归绿色
- 当前事实：当前仓库已具备 `task -> alarm -> work-order`、web build、OpenAPI validate、Docker runtime smoke 的交付基线验证记录
- 完成标准：每完成一个 P0 条目，都补齐对应回归结果并同步记录到状态/测试文档
- 依赖：所有 P0 实施项、`docs/status/test-log.md`
- 验证方式：`docker compose build web`、`docker compose build api`、相关 e2e/单测、OpenAPI 校验、Docker runtime smoke
- 关联文档：`docs/status/test-log.md`、`docs/status/current.md`

## P1 后续主线

### FE-P1-01

- 状态：`planned`
- 目标：原生替换资源中心页组
- 当前事实：`/resources*` 页面仍以原型承载路径为主
- 完成标准：资源中心概览、无人机、机场、负载、飞手页面完成原生替换并通过原型验收
- 依赖：FE-P0-01、FE-P0-02、`docs/prototype/strict-prototype-mode.md`
- 验证方式：`docker compose build web`、关键路由访问验证、逐页人工对照原型
- 关联文档：`docs/stages/14-business-system-implementation.md`

### FE-P1-02

- 状态：`planned`
- 目标：原生替换系统管理 / workflow / algorithm 页组
- 当前事实：`/admin*`、`/workflow*`、`/algorithm*` 页面仍以原型承载路径为主
- 完成标准：系统管理、工单设置、算法中心相关页面完成原生替换并通过原型验收
- 依赖：FE-P1-01、`docs/prototype/strict-prototype-mode.md`
- 验证方式：`docker compose build web`、关键路由访问验证、逐页人工对照原型
- 关联文档：`docs/stages/14-business-system-implementation.md`

### BE-P1-01

- 状态：`planned`
- 目标：推进 PostgreSQL 批次 3/4
- 当前事实：`route`、`flight-task`、`alarm`、`work-order`、`workflow` 模块仍主要依赖 `app-store`，但数据库迁移顺序已在架构文档中明确
- 完成标准：航线、任务、告警、工单、流程规则主闭环切到 PostgreSQL，并维持 `task -> alarm -> work-order` 链路可回归
- 依赖：BE-P0-01、BE-P0-02、既有业务规则 formalization 基线
- 验证方式：模块回归、端到端链路验证、`docker compose build api`、重启后数据保留验证
- 关联文档：`docs/architecture/database-migration-implementation-plan.md`、`docs/stages/14-business-system-implementation.md`

### BE-P1-02

- 状态：`planned`
- 目标：推进 PostgreSQL 批次 5/6
- 当前事实：`algorithm`、`media`、`realtime`、`events`、`audit` 模块已具备当前 API/架构边界，但未完成数据库 accepted path
- 完成标准：算法、媒体、实时状态、事件回放、审计能力切到 PostgreSQL / Timescale 方向的正式持久化路径
- 依赖：BE-P1-01、`docs/architecture/scale-out-foundation.md`
- 验证方式：模块回归、OpenAPI 校验、`docker compose build api`、缩量本地验证记录
- 关联文档：`docs/architecture/database-migration-implementation-plan.md`、`docs/architecture/scale-out-foundation.md`

## P2 延后事项

### ARCH-P2-01

- 状态：`planned`
- 目标：落地 Redis / Timescale / queue-backed event bus
- 当前事实：当前仓库已存在 Redis、TimescaleDB、可选 Redpanda 和事件总线边界，但本地实现仍以过渡路径为主
- 完成标准：热状态、时序数据、事件总线具备正式后端实现，并保持现有 API 边界稳定
- 依赖：BE-P1-02、`docs/architecture/scale-out-foundation.md`
- 验证方式：缩量本地验证、接口稳定性验证、后续专项压测记录
- 关联文档：`docs/architecture/scale-out-foundation.md`

### OPS-P2-01

- 状态：`planned`
- 目标：完成大规模压测与机队级验证
- 当前事实：当前本地验证明确只代表缩量结构正确性，不代表大规模机队容量结论
- 完成标准：形成适用于更高事件量与更大设备规模的专项验证结果
- 依赖：ARCH-P2-01、目标环境与容量方案明确
- 验证方式：专项压测、容量与恢复测试、结果归档
- 关联文档：`docs/architecture/scale-out-foundation.md`、`docs/status/test-log.md`

### INT-P2-01

- 状态：`planned`
- 目标：接入真机、真实地图、真实算法服务
- 当前事实：外部设备、地图编辑、算法结果回传仍处于明确延期能力，不属于当前 accepted runtime baseline
- 完成标准：真实设备、地图能力和算法服务接入路径明确并完成相应联调验证
- 依赖：P0/P1 核心业务基线稳定、外部接口和供应方条件具备
- 验证方式：集成联调、专项验收、运维与回退方案验证
- 关联文档：`docs/delivery/06-版本发布说明.md`、`docs/stages/14-business-system-implementation.md`
