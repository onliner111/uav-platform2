# Execution Breakdown

## 用途

本文档将 `docs/status/next-actions.md` 中的后续任务拆解为可串行执行的原子任务，便于后续由人工或代理按编号顺序推进。

使用规则：

- 一个原子任务只解决一个明确目标，不同时跨多个业务域
- 所有构建、测试、迁移、运行与验收一律在 Docker 内完成，详见 `docs/delivery/08-Docker执行约束.md`
- 每个原子任务完成后，都要先完成自身验证，再更新 `docs/status/test-log.md`
- 若任务涉及页面原生替换，必须遵守 `docs/prototype/strict-prototype-mode.md`
- 若任务涉及数据库迁移，必须保持 REST 路径稳定，并遵守 `docs/architecture/database-migration-implementation-plan.md`
- 若某页组在同一轮内批量完成原生路由切换并通过 Docker 构建，可将对应实施子任务标记为 `done`，再把页组级人工验收与文档收口放在尾项任务完成
- 若用户明确要求“先 Docker 验证，人工验收后做”，则人工验收记录可后置，不阻断后续自动执行链

任务状态约定：

- `planned`
- `in_progress`
- `blocked`
- `done`

原子任务固定字段：

- `状态`
- `目标`
- `前置依赖`
- `操作范围`
- `预期产出`
- `验证`
- `完成后解锁`

## P0 原子任务

### FE-P0-01 原生替换飞行任务页组

#### FE-P0-01-01

- 状态：`done`
- 目标：确认飞行任务页组原型映射与执行顺序
- 前置依赖：无
- 操作范围：`apps/web/src/core/prototype.ts`、`docs/prototype/strict-prototype-mode.md`
- 预期产出：飞行任务页组执行顺序固定为 `任务管理 -> 航线管理 -> 新增航线(点/面/环) -> 一键调飞 -> 飞行控制台 -> 飞行记录 -> 飞行记录详情 -> 异常告警详情 -> 告警核实 -> 媒体图片 -> 媒体视频`
- 验证：页面 key、path、原型文件名逐项可对应
- 完成后解锁：`FE-P0-01-02`

#### FE-P0-01-02

- 状态：`done`
- 目标：将 `/flight/tasks` 从原型承载切换为原生页面
- 前置依赖：`FE-P0-01-01`
- 操作范围：飞行任务列表页路由、页面组件、相关数据绑定
- 预期产出：任务管理页原生 Vue 化，结构与原型一致，不引入非原型信息架构
- 验证：`docker compose build web`、访问 `/flight/tasks`、人工对照 `任务管理.html`
- 完成后解锁：`FE-P0-01-03`

#### FE-P0-01-03

- 状态：`done`
- 目标：将 `/flight/routes` 从原型承载切换为原生页面
- 前置依赖：`FE-P0-01-02`
- 操作范围：航线管理列表页路由、页面组件、相关数据绑定
- 预期产出：航线管理页原生 Vue 化，并保留当前路由与权限模型
- 验证：`docker compose build web`、访问 `/flight/routes`、人工对照 `航线管理.html`
- 完成后解锁：`FE-P0-01-04`

#### FE-P0-01-04

- 状态：`done`
- 目标：完成新增航线三种页面原生替换
- 前置依赖：`FE-P0-01-03`
- 操作范围：`/flight/routes/point`、`/flight/routes/area`、`/flight/routes/loop`
- 预期产出：点状、面状、环状新增航线页均完成原生替换，并保持字段顺序与交互入口一致
- 验证：`docker compose build web`、三条路由访问、人工对照对应 Axure 页面
- 完成后解锁：`FE-P0-01-05`

#### FE-P0-01-05

- 状态：`done`
- 目标：完成一键调飞与飞行控制台原生替换
- 前置依赖：`FE-P0-01-04`
- 操作范围：`/flight/dispatch`、`/flight/console`
- 预期产出：两页完成原生替换，且不改变当前任务/航线主链路入口
- 验证：`docker compose build web`、两条路由访问、人工对照对应 Axure 页面
- 完成后解锁：`FE-P0-01-06`

#### FE-P0-01-06

- 状态：`done`
- 目标：完成飞行记录与详情页原生替换
- 前置依赖：`FE-P0-01-05`
- 操作范围：`/flight/records`、`/flight/records/detail`
- 预期产出：飞行记录列表和详情页完成原生替换
- 验证：`docker compose build web`、两条路由访问、人工对照对应 Axure 页面
- 完成后解锁：`FE-P0-01-07`

#### FE-P0-01-07

- 状态：`done`
- 目标：完成异常告警详情、告警核实、媒体查看页原生替换
- 前置依赖：`FE-P0-01-06`
- 操作范围：`/flight/alerts/detail`、`/flight/alerts/verify`、`/flight/media/images`、`/flight/media/videos`
- 预期产出：飞行任务页组剩余查看类页面全部原生替换完成
- 验证：`docker compose build web`、四条路由访问、人工对照对应 Axure 页面
- 完成后解锁：`FE-P0-01-08`

#### FE-P0-01-08

- 状态：`done`
- 目标：完成飞行任务页组 Docker 验收记录，并标记人工验收后置
- 前置依赖：`FE-P0-01-07`
- 操作范围：状态文档、测试文档
- 预期产出：飞行任务页组被标记为已完成的自动执行记录，Docker 回归结果已入档，人工验收已明确由用户后续补做
- 验证：`docs/status/test-log.md` 与 `docs/status/current.md` 已更新，且不再阻断 `FE-P0-02-01`
- 完成后解锁：`FE-P0-02-01`

### FE-P0-02 原生替换告警/工单页组

#### FE-P0-02-01

- 状态：`done`
- 目标：确认告警/工单页组执行顺序
- 前置依赖：`FE-P0-01-08`
- 操作范围：告警/工单页面映射与原型文件
- 预期产出：执行顺序固定为 `告警中心 -> 告警核实 -> 告警查看 -> 工单中心 -> 全部工单 -> 待我办理 -> 查看详情 -> 我已办理`
- 验证：页面 key、path、原型文件名逐项可对应
- 完成后解锁：`FE-P0-02-02`

#### FE-P0-02-02

- 状态：`done`
- 目标：完成告警中心与告警核实页原生替换
- 前置依赖：`FE-P0-02-01`
- 操作范围：`/alarms`、`/alarms/verify`
- 预期产出：告警入口页与核实页原生 Vue 化，保留现有业务动作入口
- 验证：`docker compose build web`、两条路由访问、人工对照原型
- 完成后解锁：`FE-P0-02-03`

#### FE-P0-02-03

- 状态：`done`
- 目标：完成告警查看与工单中心页原生替换
- 前置依赖：`FE-P0-02-02`
- 操作范围：`/alarms/view`、`/work-orders`
- 预期产出：告警查看与工单中心完成原生替换
- 验证：`docker compose build web`、两条路由访问、人工对照原型
- 完成后解锁：`FE-P0-02-04`

#### FE-P0-02-04

- 状态：`done`
- 目标：完成全部工单、待我办理、我已办理页原生替换
- 前置依赖：`FE-P0-02-03`
- 操作范围：`/work-orders/all`、`/work-orders/pending`、`/work-orders/completed`
- 预期产出：工单列表页组全部完成原生替换
- 验证：`docker compose build web`、三条路由访问、人工对照原型
- 完成后解锁：`FE-P0-02-05`

#### FE-P0-02-05

- 状态：`done`
- 目标：完成工单详情页原生替换与页组 Docker 验收记录
- 前置依赖：`FE-P0-02-04`
- 操作范围：`/work-orders/detail`、状态文档、测试文档
- 预期产出：告警/工单页组全部完成原生替换并形成 Docker 验收记录，人工验收已明确由用户后续补做
- 验证：`docker compose build web`、详情路由访问、文档状态更新
- 完成后解锁：`BE-P0-01-01`

### BE-P0-01 PostgreSQL 批次 1

#### BE-P0-01-01

- 状态：`done`
- 目标：确认组织与权限批次的数据边界与表结构
- 前置依赖：`FE-P0-02-05`
- 操作范围：ER 图、schema draft、批次 1 migration
- 预期产出：批次 1 的实体、关系、唯一约束、菜单绑定关系被固定，不再变更范围
- 验证：批次范围与 `departments / roles / menus / users / role_menu_bindings` 对齐
- 完成后解锁：`BE-P0-01-02`

#### BE-P0-01-02

- 状态：`done`
- 目标：补齐批次 1 migration 与初始化脚本
- 前置依赖：`BE-P0-01-01`
- 操作范围：数据库 migration 脚本、迁移入口
- 预期产出：批次 1 migration 可在 PostgreSQL 驱动下独立执行
- 验证：migration 执行成功，表与约束创建成功
- 完成后解锁：`BE-P0-01-03`

#### BE-P0-01-03

- 状态：`done`
- 目标：为 `auth / rbac / org-admin` 新增批次 1 data-access 层
- 前置依赖：`BE-P0-01-02`
- 操作范围：repository/data-access、数据库读写边界
- 预期产出：模块可以通过 PostgreSQL 访问组织与权限数据
- 验证：模块测试可在 PostgreSQL 路径运行
- 完成后解锁：`BE-P0-01-04`

#### BE-P0-01-04

- 状态：`done`
- 目标：切换 `auth / rbac / org-admin` service 到 PostgreSQL accepted path
- 前置依赖：`BE-P0-01-03`
- 操作范围：service 层、配置驱动、保留 REST 路径
- 预期产出：批次 1 核心模块不再依赖 `app-store` 作为 accepted path
- 验证：相关 unit/integration/e2e 通过
- 完成后解锁：`BE-P0-01-05`

#### BE-P0-01-05

- 状态：`done`
- 目标：完成批次 1 Docker 回归与文档记录
- 前置依赖：`BE-P0-01-04`
- 操作范围：构建、测试、重启持久化、状态记录
- 预期产出：批次 1 完成记录与验证结果入档
- 验证：`docker compose build api`、相关 e2e、重启后数据保留、`docs/status/test-log.md` 更新
- 完成后解锁：`BE-P0-02-01`

### BE-P0-02 PostgreSQL 批次 2

#### BE-P0-02-01

- 状态：`done`
- 目标：确认资源主数据批次的边界与约束
- 前置依赖：`BE-P0-01-05`
- 操作范围：资源表设计、唯一性与引用约束
- 预期产出：`airports / payloads / pilots / drones` 的关系与删除约束被固定
- 验证：范围与 schema draft、迁移计划一致
- 完成后解锁：`BE-P0-02-02`

#### BE-P0-02-02

- 状态：`done`
- 目标：补齐批次 2 migration 与初始化脚本
- 前置依赖：`BE-P0-02-01`
- 操作范围：数据库 migration、迁移入口
- 预期产出：批次 2 migration 可独立执行
- 验证：migration 执行成功，资源相关表与约束创建成功
- 完成后解锁：`BE-P0-02-03`

#### BE-P0-02-03

- 状态：`done`
- 目标：为 `resource` 模块新增 PostgreSQL data-access 层
- 前置依赖：`BE-P0-02-02`
- 操作范围：resource repository/data-access
- 预期产出：资源模块可经 PostgreSQL 读写主数据
- 验证：资源模块测试可在 PostgreSQL 路径运行
- 完成后解锁：`BE-P0-02-04`

#### BE-P0-02-04

- 状态：`done`
- 目标：切换 `resource` service 到 PostgreSQL accepted path
- 前置依赖：`BE-P0-02-03`
- 操作范围：resource service、配置驱动、引用校验逻辑
- 预期产出：资源模块默认 accepted path 不再依赖 `app-store`
- 验证：资源相关 unit/integration/e2e 通过
- 完成后解锁：`BE-P0-02-05`

#### BE-P0-02-05

- 状态：`done`
- 目标：完成批次 2 Docker 回归与文档记录
- 前置依赖：`BE-P0-02-04`
- 操作范围：构建、测试、重启持久化、状态记录
- 预期产出：批次 2 完成记录与验证结果入档
- 验证：`docker compose build api`、相关 e2e、重启后数据保留、文档更新
- 完成后解锁：`BE-P1-01-01`

### QA-P0-01 主链路回归

#### QA-P0-01-01

- 状态：`in_progress`
- 目标：建立 P0 执行后的固定回归清单
- 前置依赖：无
- 操作范围：web build、api build、OpenAPI、关键链路、Docker smoke
- 预期产出：每个 P0 子任务完成后均执行同一套最小回归
- 验证：回归清单在文档中固定，不再临时决定
- 完成后解锁：`QA-P0-01-02`

#### QA-P0-01-02

- 状态：`in_progress`
- 目标：在每次 FE 子任务完成后记录前端回归结果
- 前置依赖：相关 FE 子任务完成
- 操作范围：构建、关键路由访问、原型对照验收
- 预期产出：前端替换任务对应的回归结果被写入 `docs/status/test-log.md`
- 验证：测试日志中存在对应日期和任务编号记录
- 完成后解锁：持续循环执行

#### QA-P0-01-03

- 状态：`planned`
- 目标：在每次 BE 子任务完成后记录后端回归结果
- 前置依赖：相关 BE 子任务完成
- 操作范围：migration、单测、e2e、OpenAPI、Docker smoke、重启持久化
- 预期产出：后端迁移任务对应的回归结果被写入 `docs/status/test-log.md`
- 验证：测试日志中存在对应日期和任务编号记录
- 完成后解锁：持续循环执行

## P1 原子任务

### FE-P1-01 资源中心页组

#### FE-P1-01-01

- 状态：`done`
- 目标：确认资源中心页组原型映射与执行顺序
- 前置依赖：`BE-P1-02-12`
- 操作范围：`apps/web/src/core/prototype.ts`、资源中心原型页面映射
- 预期产出：资源中心页组执行顺序固定为 `资源中心 -> 无人机管理 -> 机场管理 -> 负载管理 -> 飞手管理`
- 验证：页面 key、path、原型文件名逐项可对应
- 完成后解锁：`FE-P1-01-02`

#### FE-P1-01-02

- 状态：`done`
- 目标：将 `/resources` 与 `/resources/drones` 切到原生壳层路径
- 前置依赖：`FE-P1-01-01`
- 操作范围：资源中心概览页、无人机管理页路由与页面承载组件
- 预期产出：资源中心与无人机管理页不再走 prototype iframe 路径
- 验证：`docker compose build web`、访问 `/resources` 与 `/resources/drones`
- 完成后解锁：`FE-P1-01-03`

#### FE-P1-01-03

- 状态：`done`
- 目标：将机场、负载、飞手页切到原生壳层路径
- 前置依赖：`FE-P1-01-02`
- 操作范围：`/resources/airports`、`/resources/payloads`、`/resources/pilots`
- 预期产出：资源中心页组全部切到原生壳层路径，并统一由域内原生承载页运行
- 验证：`docker compose build web`、关键路由访问
- 完成后解锁：`FE-P1-01-04`

#### FE-P1-01-04

- 状态：`done`
- 目标：补齐资源中心页组 Docker 验证
- 前置依赖：`FE-P1-01-03`
- 操作范围：Vitest 路由验证、web Docker 构建
- 预期产出：测试覆盖资源中心代表路由，构建保持绿色
- 验证：`docker compose build web`、`pnpm --filter @uav/web test --run`、`pnpm --filter @uav/web build`
- 完成后解锁：`FE-P1-01-05`

#### FE-P1-01-05

- 状态：`done`
- 目标：完成资源中心页组文档记录并将人工验收后置
- 前置依赖：`FE-P1-01-04`
- 操作范围：状态文档、测试文档
- 预期产出：资源中心页组自动执行完成，人工 Axure 验收由用户后续补做
- 验证：`docs/status/current.md`、`docs/status/test-log.md`、`docs/status/next-actions.md` 更新
- 完成后解锁：`FE-P1-02-01`

### FE-P1-02 系统管理 / workflow / algorithm 页组

#### FE-P1-02-01

- 状态：`done`
- 目标：确认系统管理 / workflow / algorithm 页组原型映射与执行顺序
- 前置依赖：`FE-P1-01-05`
- 操作范围：对应页组原型映射、路由与页面 key
- 预期产出：算法中心、workflow、系统管理页组的页面顺序与路由映射被固定
- 验证：页面 key、path、原型文件名逐项可对应
- 完成后解锁：`FE-P1-02-02`

#### FE-P1-02-02

- 状态：`done`
- 目标：将 workflow 页组切到原生壳层路径
- 前置依赖：`FE-P1-02-01`
- 操作范围：`/workflow/rules`、`/workflow/timeouts`、`/workflow/processes`、`/workflow/processes/new`、`/workflow/event-levels`
- 预期产出：workflow 页组不再走 prototype iframe 路径
- 验证：`docker compose build web`、访问代表路由 `/workflow/rules`
- 完成后解锁：`FE-P1-02-03`

#### FE-P1-02-03

- 状态：`done`
- 目标：将算法中心页组切到原生壳层路径
- 前置依赖：`FE-P1-02-02`
- 操作范围：`/algorithm/repository`、`/algorithm/detail`、`/algorithm/application`
- 预期产出：算法中心页组不再走 prototype iframe 路径
- 验证：`docker compose build web`、访问代表路由 `/algorithm/repository`
- 完成后解锁：`FE-P1-02-04`

#### FE-P1-02-04

- 状态：`done`
- 目标：将系统管理页组切到原生壳层路径
- 前置依赖：`FE-P1-02-03`
- 操作范围：全部 `/admin/*` 页面
- 预期产出：系统管理页组不再走 prototype iframe 路径
- 验证：`docker compose build web`、访问代表路由 `/admin/departments`
- 完成后解锁：`FE-P1-02-05`

#### FE-P1-02-05

- 状态：`done`
- 目标：补齐系统管理 / workflow / algorithm 页组 Docker 验证与文档记录
- 前置依赖：`FE-P1-02-04`
- 操作范围：Vitest 路由验证、web Docker 构建、状态文档、测试文档
- 预期产出：前端 P1 页组自动执行完成，Vitest 覆盖扩展到 workflow、algorithm、admin 代表路由，人工 Axure 验收后置
- 验证：`docker compose build web`、`pnpm --filter @uav/web test --run`、`pnpm --filter @uav/web build`、文档更新
- 完成后解锁：`ARCH-P2-01-01`

### BE-P1-01 PostgreSQL 批次 3/4

#### BE-P1-01-01

- 状态：`done`
- 目标：确认批次 3 的范围与约束
- 前置依赖：`BE-P0-02-05`
- 操作范围：`routes / route_waypoints / flight_tasks / flight_records`
- 预期产出：航线与任务主闭环的实体、引用关系、删除约束与状态机范围被固定
- 验证：范围与 `docs/architecture/database-migration-implementation-plan.md` 对齐
- 完成后解锁：`BE-P1-01-02`

#### BE-P1-01-02

- 状态：`done`
- 目标：补齐批次 3 migration 与初始化脚本
- 前置依赖：`BE-P1-01-01`
- 操作范围：`003_batch3_route_task.sql`、迁移入口
- 预期产出：航线、任务、飞行记录相关表可在 PostgreSQL 驱动下独立创建并带有基线 seed
- 验证：`docker compose run --rm -e PERSISTENCE_DRIVER=postgres api sh -lc "pnpm --filter @uav/api db:migrate"` 成功
- 完成后解锁：`BE-P1-01-03`

#### BE-P1-01-03

- 状态：`done`
- 目标：为 `route` 模块新增 PostgreSQL data-access 层
- 前置依赖：`BE-P1-01-02`
- 操作范围：`RouteTaskRepository`、`route` 模块查询/写入边界
- 预期产出：航线列表、创建、更新、删除可经 PostgreSQL 执行，并保留现有 REST 路径
- 验证：`routes` CRUD 相关 e2e 在 PostgreSQL 驱动下保持绿色
- 完成后解锁：`BE-P1-01-04`

#### BE-P1-01-04

- 状态：`done`
- 目标：为 `flight-task` 模块新增 PostgreSQL data-access 层
- 前置依赖：`BE-P1-01-03`
- 操作范围：`RouteTaskRepository`、`flight-task` 模块查询/写入边界
- 预期产出：任务概览、列表、CRUD、状态迁移、飞行记录查询可经 PostgreSQL 执行
- 验证：`flight-tasks` CRUD、状态流转、记录查询相关 e2e 在 PostgreSQL 驱动下保持绿色
- 完成后解锁：`BE-P1-01-05`

#### BE-P1-01-05

- 状态：`done`
- 目标：切换 `route / flight-task` service 到 PostgreSQL accepted path
- 前置依赖：`BE-P1-01-04`
- 操作范围：service 层、配置驱动、操作日志与事件总线兼容
- 预期产出：批次 3 accepted path 不再依赖 `app-store`
- 验证：`docker compose build api --progress plain`、相关 e2e 通过
- 完成后解锁：`BE-P1-01-06`

#### BE-P1-01-06

- 状态：`done`
- 目标：完成批次 3 Docker 回归与文档记录
- 前置依赖：`BE-P1-01-05`
- 操作范围：迁移、e2e、状态文档、测试文档
- 预期产出：批次 3 的 Docker 验证结果入档，并正式解锁批次 4
- 验证：`docker compose run --rm -e PERSISTENCE_DRIVER=postgres api sh -lc "pnpm --filter @uav/api db:migrate && pnpm --filter @uav/api test:e2e"` 通过
- 完成后解锁：`BE-P1-01-07`

#### BE-P1-01-07

- 状态：`done`
- 目标：确认批次 4 的范围与约束
- 前置依赖：`BE-P1-01-06`
- 操作范围：`event_levels / workflow_rules / workflow_templates / alarm_events / work_orders`
- 预期产出：`workflow / alarm / work-order` 的实体、规则映射、流转约束与链路边界被固定
- 验证：范围与 `docs/architecture/database-migration-implementation-plan.md` 对齐，并能映射到现有 service 逻辑
- 完成后解锁：`BE-P1-01-08`

#### BE-P1-01-08

- 状态：`done`
- 目标：补齐批次 4 migration 与初始化脚本
- 前置依赖：`BE-P1-01-07`
- 操作范围：批次 4 migration、迁移入口
- 预期产出：workflow、告警、工单相关表可在 PostgreSQL 驱动下独立创建并带有基线 seed
- 验证：`docker compose run --rm -e PERSISTENCE_DRIVER=postgres api sh -lc "pnpm --filter @uav/api db:migrate"` 成功
- 完成后解锁：`BE-P1-01-09`

#### BE-P1-01-09

- 状态：`done`
- 目标：为 `workflow` 模块新增 PostgreSQL data-access 层
- 前置依赖：`BE-P1-01-08`
- 操作范围：workflow repository/data-access、规则与模板查询/写入
- 预期产出：流程模板、流程规则、事件等级可经 PostgreSQL 读写
- 验证：workflow 相关 e2e 在 PostgreSQL 驱动下保持绿色
- 完成后解锁：`BE-P1-01-10`

#### BE-P1-01-10

- 状态：`done`
- 目标：为 `alarm / work-order` 模块新增 PostgreSQL data-access 层
- 前置依赖：`BE-P1-01-09`
- 操作范围：alarm/work-order repository、告警升级与工单流转读写边界
- 预期产出：告警事件、工单创建/办理/办结可经 PostgreSQL 读写
- 验证：告警与工单相关 e2e 在 PostgreSQL 驱动下保持绿色
- 完成后解锁：`BE-P1-01-11`

#### BE-P1-01-11

- 状态：`done`
- 目标：切换 `workflow / alarm / work-order` service 到 PostgreSQL accepted path
- 前置依赖：`BE-P1-01-10`
- 操作范围：service 层、规则匹配、链路状态迁移
- 预期产出：批次 4 主闭环不再依赖 `app-store`
- 验证：`task -> alarm -> work-order` 主链路在 PostgreSQL 驱动下可回归
- 完成后解锁：`BE-P1-01-12`

#### BE-P1-01-12

- 状态：`done`
- 目标：完成批次 4 Docker 回归与文档记录
- 前置依赖：`BE-P1-01-11`
- 操作范围：构建、e2e、OpenAPI、状态文档、测试文档
- 预期产出：批次 4 验证结果入档，并解锁 `BE-P1-02`
- 验证：`docker compose build api --progress plain`、PostgreSQL 驱动 e2e、主链路回归、文档更新
- 完成后解锁：`BE-P1-02-01`

### BE-P1-02 PostgreSQL 批次 5/6

#### BE-P1-02-01

- 状态：`done`
- 目标：确认批次 5 的范围与当前 service 边界
- 前置依赖：`BE-P1-01-12`
- 操作范围：`algorithm`、`media` 模块及其与 `task / alarm / drone` 的引用关系
- 预期产出：算法仓库、算法运行、媒体索引的实体、唯一约束和引用边界被固定
- 验证：范围与 `docs/architecture/database-migration-implementation-plan.md`、当前 controller/service 代码对齐
- 完成后解锁：`BE-P1-02-02`

#### BE-P1-02-02

- 状态：`done`
- 目标：补齐批次 5 migration 与初始化脚本
- 前置依赖：`BE-P1-02-01`
- 操作范围：批次 5 migration、迁移入口
- 预期产出：`algorithms`、`algorithm_runs`、`media_assets` 相关表可在 PostgreSQL 驱动下独立创建并带有基线 seed
- 验证：`docker compose run --rm -e PERSISTENCE_DRIVER=postgres api sh -lc "pnpm --filter @uav/api db:migrate"` 成功
- 完成后解锁：`BE-P1-02-03`

#### BE-P1-02-03

- 状态：`done`
- 目标：为 `algorithm` 模块新增 PostgreSQL data-access 层
- 前置依赖：`BE-P1-02-02`
- 操作范围：algorithm repository/data-access、算法仓库与运行记录读写边界
- 预期产出：算法列表、CRUD、运行实例与状态流转可经 PostgreSQL 执行
- 验证：algorithm 相关 e2e 在 PostgreSQL 驱动下保持绿色
- 完成后解锁：`BE-P1-02-04`

#### BE-P1-02-04

- 状态：`done`
- 目标：为 `media` 模块新增 PostgreSQL data-access 层
- 前置依赖：`BE-P1-02-03`
- 操作范围：media repository/data-access、媒体索引查询与写入边界
- 预期产出：媒体索引列表与创建可经 PostgreSQL 执行，并保持事件回放链路稳定
- 验证：media 相关 e2e 在 PostgreSQL 驱动下保持绿色
- 完成后解锁：`BE-P1-02-05`

#### BE-P1-02-05

- 状态：`done`
- 目标：切换 `algorithm / media` service 到 PostgreSQL accepted path
- 前置依赖：`BE-P1-02-04`
- 操作范围：service 层、唯一性校验、运行状态流转、媒体引用校验
- 预期产出：批次 5 accepted path 不再依赖 `app-store`
- 验证：`docker compose build api --progress plain`、相关 e2e 通过
- 完成后解锁：`BE-P1-02-06`

#### BE-P1-02-06

- 状态：`done`
- 目标：完成批次 5 Docker 回归与文档记录
- 前置依赖：`BE-P1-02-05`
- 操作范围：构建、e2e、OpenAPI、状态文档、测试文档
- 预期产出：批次 5 验证结果入档，并解锁批次 6
- 验证：`docker compose run --rm -e PERSISTENCE_DRIVER=postgres api sh -lc "pnpm --filter @uav/api db:migrate && pnpm --filter @uav/api test:e2e"`、文档更新
- 完成后解锁：`BE-P1-02-07`

#### BE-P1-02-07

- 状态：`done`
- 目标：确认批次 6 的范围与实时/审计边界
- 前置依赖：`BE-P1-02-06`
- 操作范围：`ingest / realtime / events / audit` 与 Timescale 方向的持久化边界
- 预期产出：实时状态、轨迹、事件回放、审计日志的 accepted path 范围被固定
- 验证：范围与 `docs/architecture/scale-out-foundation.md`、数据库迁移计划对齐
- 完成后解锁：`BE-P1-02-08`

#### BE-P1-02-08

- 状态：`done`
- 目标：补齐批次 6 migration 与初始化脚本
- 前置依赖：`BE-P1-02-07`
- 操作范围：批次 6 migration、迁移入口
- 预期产出：实时状态、轨迹、回放、审计相关表可在 PostgreSQL / Timescale 方向创建
- 验证：迁移执行成功，索引与约束创建成功
- 完成后解锁：`BE-P1-02-09`

#### BE-P1-02-09

- 状态：`done`
- 目标：为 `ingest / realtime / events` 新增 PostgreSQL data-access 层
- 前置依赖：`BE-P1-02-08`
- 操作范围：热点状态、轨迹历史、事件回放 repository/data-access
- 预期产出：实时与事件模块可读取正式持久化路径
- 验证：realtime/events 相关 e2e 与缩量查询保持绿色
- 完成后解锁：`BE-P1-02-10`

#### BE-P1-02-10

- 状态：`done`
- 目标：为 `audit` 新增正式持久化路径
- 前置依赖：`BE-P1-02-09`
- 操作范围：登录日志、操作日志 data-access 与查询边界
- 预期产出：审计日志不再只依赖 `app-store`
- 验证：audit 相关 API 或服务级验证通过
- 完成后解锁：`BE-P1-02-11`

#### BE-P1-02-11

- 状态：`done`
- 目标：切换批次 6 service 到正式持久化路径
- 前置依赖：`BE-P1-02-10`
- 操作范围：ingest/realtime/events/audit service 层
- 预期产出：批次 6 accepted path 不再依赖过渡型文件存储
- 验证：Docker 缩量回归、接口稳定性验证
- 完成后解锁：`BE-P1-02-12`

#### BE-P1-02-12

- 状态：`done`
- 目标：完成批次 6 Docker 回归与文档记录
- 前置依赖：`BE-P1-02-11`
- 操作范围：构建、缩量验证、状态文档、测试文档
- 预期产出：批次 6 验证结果入档，并为 `ARCH-P2-01` 做好前置准备
- 验证：Docker 构建、缩量验证、文档更新
- 完成后解锁：`FE-P1-01`

## P2 原子任务

### ARCH-P2-01

#### ARCH-P2-01-01

- 状态：`done`
- 目标：确认 scale-out P2 的边界与驱动开关
- 前置依赖：`FE-P1-02-05`
- 操作范围：`docs/architecture/scale-out-foundation.md`、Docker Compose 环境变量、现有模块边界
- 预期产出：Redis、Timescale、Redpanda 的 accepted path 与开关固定为 `HOT_STATE_DRIVER`、`PERSISTENCE_DRIVER`、`EVENT_BUS_DRIVER`
- 验证：边界与现有模块、Compose 服务、架构文档可对齐
- 完成后解锁：`ARCH-P2-01-02`

#### ARCH-P2-01-02

- 状态：`done`
- 目标：落地 Redis 热状态路径
- 前置依赖：`ARCH-P2-01-01`
- 操作范围：热状态模块、实时查询路径、Docker Compose env
- 预期产出：实时状态写入与查询可在 `HOT_STATE_DRIVER=redis` 下走 Redis accepted path
- 验证：Docker 内 e2e 通过，`redis-cli HGETALL uav:realtime:drone-states` 可见数据
- 完成后解锁：`ARCH-P2-01-03`

#### ARCH-P2-01-03

- 状态：`done`
- 目标：落地 Timescale 时序路径
- 前置依赖：`ARCH-P2-01-02`
- 操作范围：migration 007/008、telemetry schema、迁移入口
- 预期产出：`telemetry_track_points` 通过 Timescale hypertable 管理
- 验证：Docker 内 migration 通过，`timescaledb_information.hypertables` 可查询到 `telemetry_track_points`
- 完成后解锁：`ARCH-P2-01-04`

#### ARCH-P2-01-04

- 状态：`done`
- 目标：落地 Redpanda queue-backed event bus
- 前置依赖：`ARCH-P2-01-03`
- 操作范围：事件总线实现、Compose `redpanda` 服务、topic 配置
- 预期产出：`EVENT_BUS_DRIVER=redpanda` 下业务事件可发布到 `uav.platform.events`
- 验证：Docker 内 e2e 通过，`rpk topic list` 与 `rpk topic consume` 可看到事件
- 完成后解锁：`ARCH-P2-01-05`

#### ARCH-P2-01-05

- 状态：`done`
- 目标：完成 Redis + Timescale + Redpanda 兼容性验证
- 前置依赖：`ARCH-P2-01-04`
- 操作范围：组合驱动下的 API Docker 回归与专项 smoke
- 预期产出：`postgres + redis + redpanda` 组合路径保持 API 合同与主链路稳定
- 验证：`docker exec -e PERSISTENCE_DRIVER=postgres -e HOT_STATE_DRIVER=redis -e EVENT_BUS_DRIVER=redpanda -e EVENT_BUS_TOPIC=uav.platform.events uav-platform2-api-1 sh -lc "cd /workspace && pnpm --filter @uav/api db:migrate && pnpm --filter @uav/api test:e2e"` 通过
- 完成后解锁：`ARCH-P2-01-06`

#### ARCH-P2-01-06

- 状态：`done`
- 目标：完成 scale-out P2 文档记录
- 前置依赖：`ARCH-P2-01-05`
- 操作范围：状态文档、测试文档、架构文档
- 预期产出：`ARCH-P2-01` 被正式标记为已完成，并为 `OPS-P2-01` 提供清晰阻塞边界
- 验证：`docs/status/current.md`、`docs/status/next-actions.md`、`docs/status/test-log.md`、`docs/architecture/scale-out-foundation.md` 更新
- 完成后解锁：`OPS-P2-01-01`

### OPS-P2-01

#### OPS-P2-01-01

- 状态：`done`
- 目标：确认机队级压测的 accepted scope 与阻塞条件
- 前置依赖：`ARCH-P2-01-06`
- 操作范围：`docs/architecture/scale-out-foundation.md`、当前 Docker 验证结论、仓库内现有脚本与环境
- 预期产出：明确“当前仓库仅完成缩量结构验证，不能作为机队级容量结论”的执行边界
- 验证：状态文档与执行清单对 `OPS-P2-01` 的阻塞原因描述一致
- 完成后解锁：`OPS-P2-01-02`

#### OPS-P2-01-02

- 状态：`blocked`
- 目标：准备机队级压测环境
- 前置依赖：`OPS-P2-01-01`
- 操作范围：专用容量环境、压测配额、监控与日志留存
- 预期产出：具备可支撑更高事件量与更多设备规模的测试环境
- 验证：环境、容量基线与监控面板可用
- 完成后解锁：`OPS-P2-01-03`

#### OPS-P2-01-03

- 状态：`blocked`
- 目标：执行 ingest 压测
- 前置依赖：`OPS-P2-01-02`
- 操作范围：设备心跳、遥测、算法结果写入路径
- 预期产出：形成 ingest 吞吐、延迟、失败率结果
- 验证：专项压测报告与原始指标归档
- 完成后解锁：`OPS-P2-01-04`

#### OPS-P2-01-04

- 状态：`blocked`
- 目标：执行 hot-state 与历史查询压测
- 前置依赖：`OPS-P2-01-03`
- 操作范围：Redis 热状态读取、Timescale 历史查询
- 预期产出：形成热点读取、轨迹查询延迟与资源占用结果
- 验证：专项压测报告与原始指标归档
- 完成后解锁：`OPS-P2-01-05`

#### OPS-P2-01-05

- 状态：`blocked`
- 目标：执行故障恢复测试与结果归档
- 前置依赖：`OPS-P2-01-04`
- 操作范围：队列、缓存、数据库异常与恢复路径
- 预期产出：形成恢复时间、数据完整性、回退策略结果
- 验证：恢复演练记录与归档文档
- 完成后解锁：`INT-P2-01-01`

### INT-P2-01

#### INT-P2-01-01

- 状态：`done`
- 目标：确认真实集成的边界与外部前置条件
- 前置依赖：`OPS-P2-01-05`
- 操作范围：仓库内现有实现、交付文档、延期范围说明
- 预期产出：明确当前仓库缺失真机 SDK、地图供应方能力、外部算法服务端点与联调环境
- 验证：状态文档与执行清单对 `INT-P2-01` 的阻塞原因描述一致
- 完成后解锁：`INT-P2-01-02`

#### INT-P2-01-02

- 状态：`blocked`
- 目标：接入真机与设备侧能力
- 前置依赖：`INT-P2-01-01`
- 操作范围：设备 SDK、连接器、协议与联调环境
- 预期产出：真机接入路径与控制/遥测链路具备可验证实现
- 验证：真机联调记录、异常回退与运行约束
- 完成后解锁：`INT-P2-01-03`

#### INT-P2-01-03

- 状态：`blocked`
- 目标：接入真实地图能力
- 前置依赖：`INT-P2-01-02`
- 操作范围：地图供应方凭据、编辑能力、坐标与安全策略
- 预期产出：真实地图加载、绘制与配置路径具备可验证实现
- 验证：地图联调记录、密钥与回退方案
- 完成后解锁：`INT-P2-01-04`

#### INT-P2-01-04

- 状态：`blocked`
- 目标：接入外部算法服务并完成联调
- 前置依赖：`INT-P2-01-03`
- 操作范围：算法服务端点、鉴权、结果回传、告警/工单联动
- 预期产出：外部算法服务可参与业务闭环并完成专项联调
- 验证：联调记录、专项验收、回退方案
- 完成后解锁：无

## 自动执行建议

后续若按代理方式执行，建议使用以下粒度：

- 一次只领取一个原子任务编号
- 先完成该任务的代码或文档变更
- 再完成该任务自己的最小验证
- 最后更新 `docs/status/test-log.md` 与必要状态文档

不建议一次跨多个页组或跨多个数据库批次混做，否则会破坏当前 backlog 的串行依赖关系。
