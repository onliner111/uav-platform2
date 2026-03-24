# Execution Breakdown

## 用途

本文档将 `docs/status/next-actions.md` 中的后续任务拆解为可串行执行的原子任务，便于后续由人工或代理按编号顺序推进。

使用规则：

- 一个原子任务只解决一个明确目标，不同时跨多个业务域
- 每个原子任务完成后，都要先完成自身验证，再更新 `docs/status/test-log.md`
- 若任务涉及页面原生替换，必须遵守 `docs/prototype/strict-prototype-mode.md`
- 若任务涉及数据库迁移，必须保持 REST 路径稳定，并遵守 `docs/architecture/database-migration-implementation-plan.md`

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

- 状态：`planned`
- 目标：确认飞行任务页组原型映射与执行顺序
- 前置依赖：无
- 操作范围：`apps/web/src/core/prototype.ts`、`docs/prototype/strict-prototype-mode.md`
- 预期产出：飞行任务页组执行顺序固定为 `任务管理 -> 航线管理 -> 新增航线(点/面/环) -> 一键调飞 -> 飞行控制台 -> 飞行记录 -> 飞行记录详情 -> 异常告警详情 -> 告警核实 -> 媒体图片 -> 媒体视频`
- 验证：页面 key、path、原型文件名逐项可对应
- 完成后解锁：`FE-P0-01-02`

#### FE-P0-01-02

- 状态：`planned`
- 目标：将 `/flight/tasks` 从原型承载切换为原生页面
- 前置依赖：`FE-P0-01-01`
- 操作范围：飞行任务列表页路由、页面组件、相关数据绑定
- 预期产出：任务管理页原生 Vue 化，结构与原型一致，不引入非原型信息架构
- 验证：`docker compose build web`、访问 `/flight/tasks`、人工对照 `任务管理.html`
- 完成后解锁：`FE-P0-01-03`

#### FE-P0-01-03

- 状态：`planned`
- 目标：将 `/flight/routes` 从原型承载切换为原生页面
- 前置依赖：`FE-P0-01-02`
- 操作范围：航线管理列表页路由、页面组件、相关数据绑定
- 预期产出：航线管理页原生 Vue 化，并保留当前路由与权限模型
- 验证：`docker compose build web`、访问 `/flight/routes`、人工对照 `航线管理.html`
- 完成后解锁：`FE-P0-01-04`

#### FE-P0-01-04

- 状态：`planned`
- 目标：完成新增航线三种页面原生替换
- 前置依赖：`FE-P0-01-03`
- 操作范围：`/flight/routes/point`、`/flight/routes/area`、`/flight/routes/loop`
- 预期产出：点状、面状、环状新增航线页均完成原生替换，并保持字段顺序与交互入口一致
- 验证：`docker compose build web`、三条路由访问、人工对照对应 Axure 页面
- 完成后解锁：`FE-P0-01-05`

#### FE-P0-01-05

- 状态：`planned`
- 目标：完成一键调飞与飞行控制台原生替换
- 前置依赖：`FE-P0-01-04`
- 操作范围：`/flight/dispatch`、`/flight/console`
- 预期产出：两页完成原生替换，且不改变当前任务/航线主链路入口
- 验证：`docker compose build web`、两条路由访问、人工对照对应 Axure 页面
- 完成后解锁：`FE-P0-01-06`

#### FE-P0-01-06

- 状态：`planned`
- 目标：完成飞行记录与详情页原生替换
- 前置依赖：`FE-P0-01-05`
- 操作范围：`/flight/records`、`/flight/records/detail`
- 预期产出：飞行记录列表和详情页完成原生替换
- 验证：`docker compose build web`、两条路由访问、人工对照对应 Axure 页面
- 完成后解锁：`FE-P0-01-07`

#### FE-P0-01-07

- 状态：`planned`
- 目标：完成异常告警详情、告警核实、媒体查看页原生替换
- 前置依赖：`FE-P0-01-06`
- 操作范围：`/flight/alerts/detail`、`/flight/alerts/verify`、`/flight/media/images`、`/flight/media/videos`
- 预期产出：飞行任务页组剩余查看类页面全部原生替换完成
- 验证：`docker compose build web`、四条路由访问、人工对照对应 Axure 页面
- 完成后解锁：`FE-P0-01-08`

#### FE-P0-01-08

- 状态：`planned`
- 目标：完成飞行任务页组验收记录
- 前置依赖：`FE-P0-01-07`
- 操作范围：状态文档、测试文档
- 预期产出：飞行任务页组被标记为已完成的执行记录，补充验收与回归结果
- 验证：`docs/status/test-log.md` 与 `docs/status/current.md` 已更新
- 完成后解锁：`FE-P0-02-01`

### FE-P0-02 原生替换告警/工单页组

#### FE-P0-02-01

- 状态：`planned`
- 目标：确认告警/工单页组执行顺序
- 前置依赖：`FE-P0-01-08`
- 操作范围：告警/工单页面映射与原型文件
- 预期产出：执行顺序固定为 `告警中心 -> 告警核实 -> 告警查看 -> 工单中心 -> 全部工单 -> 待我办理 -> 查看详情 -> 我已办理`
- 验证：页面 key、path、原型文件名逐项可对应
- 完成后解锁：`FE-P0-02-02`

#### FE-P0-02-02

- 状态：`planned`
- 目标：完成告警中心与告警核实页原生替换
- 前置依赖：`FE-P0-02-01`
- 操作范围：`/alarms`、`/alarms/verify`
- 预期产出：告警入口页与核实页原生 Vue 化，保留现有业务动作入口
- 验证：`docker compose build web`、两条路由访问、人工对照原型
- 完成后解锁：`FE-P0-02-03`

#### FE-P0-02-03

- 状态：`planned`
- 目标：完成告警查看与工单中心页原生替换
- 前置依赖：`FE-P0-02-02`
- 操作范围：`/alarms/view`、`/work-orders`
- 预期产出：告警查看与工单中心完成原生替换
- 验证：`docker compose build web`、两条路由访问、人工对照原型
- 完成后解锁：`FE-P0-02-04`

#### FE-P0-02-04

- 状态：`planned`
- 目标：完成全部工单、待我办理、我已办理页原生替换
- 前置依赖：`FE-P0-02-03`
- 操作范围：`/work-orders/all`、`/work-orders/pending`、`/work-orders/completed`
- 预期产出：工单列表页组全部完成原生替换
- 验证：`docker compose build web`、三条路由访问、人工对照原型
- 完成后解锁：`FE-P0-02-05`

#### FE-P0-02-05

- 状态：`planned`
- 目标：完成工单详情页原生替换与页组验收
- 前置依赖：`FE-P0-02-04`
- 操作范围：`/work-orders/detail`、状态文档、测试文档
- 预期产出：告警/工单页组全部完成原生替换并形成验收记录
- 验证：`docker compose build web`、详情路由访问、文档状态更新
- 完成后解锁：`BE-P0-01-01`

### BE-P0-01 PostgreSQL 批次 1

#### BE-P0-01-01

- 状态：`planned`
- 目标：确认组织与权限批次的数据边界与表结构
- 前置依赖：`FE-P0-02-05`
- 操作范围：ER 图、schema draft、批次 1 migration
- 预期产出：批次 1 的实体、关系、唯一约束、菜单绑定关系被固定，不再变更范围
- 验证：批次范围与 `departments / roles / menus / users / role_menu_bindings` 对齐
- 完成后解锁：`BE-P0-01-02`

#### BE-P0-01-02

- 状态：`planned`
- 目标：补齐批次 1 migration 与初始化脚本
- 前置依赖：`BE-P0-01-01`
- 操作范围：数据库 migration 脚本、迁移入口
- 预期产出：批次 1 migration 可在 PostgreSQL 驱动下独立执行
- 验证：migration 执行成功，表与约束创建成功
- 完成后解锁：`BE-P0-01-03`

#### BE-P0-01-03

- 状态：`planned`
- 目标：为 `auth / rbac / org-admin` 新增批次 1 data-access 层
- 前置依赖：`BE-P0-01-02`
- 操作范围：repository/data-access、数据库读写边界
- 预期产出：模块可以通过 PostgreSQL 访问组织与权限数据
- 验证：模块测试可在 PostgreSQL 路径运行
- 完成后解锁：`BE-P0-01-04`

#### BE-P0-01-04

- 状态：`planned`
- 目标：切换 `auth / rbac / org-admin` service 到 PostgreSQL accepted path
- 前置依赖：`BE-P0-01-03`
- 操作范围：service 层、配置驱动、保留 REST 路径
- 预期产出：批次 1 核心模块不再依赖 `app-store` 作为 accepted path
- 验证：相关 unit/integration/e2e 通过
- 完成后解锁：`BE-P0-01-05`

#### BE-P0-01-05

- 状态：`planned`
- 目标：完成批次 1 本机回归与文档记录
- 前置依赖：`BE-P0-01-04`
- 操作范围：构建、测试、重启持久化、状态记录
- 预期产出：批次 1 完成记录与验证结果入档
- 验证：`docker compose build api`、相关 e2e、重启后数据保留、`docs/status/test-log.md` 更新
- 完成后解锁：`BE-P0-02-01`

### BE-P0-02 PostgreSQL 批次 2

#### BE-P0-02-01

- 状态：`planned`
- 目标：确认资源主数据批次的边界与约束
- 前置依赖：`BE-P0-01-05`
- 操作范围：资源表设计、唯一性与引用约束
- 预期产出：`airports / payloads / pilots / drones` 的关系与删除约束被固定
- 验证：范围与 schema draft、迁移计划一致
- 完成后解锁：`BE-P0-02-02`

#### BE-P0-02-02

- 状态：`planned`
- 目标：补齐批次 2 migration 与初始化脚本
- 前置依赖：`BE-P0-02-01`
- 操作范围：数据库 migration、迁移入口
- 预期产出：批次 2 migration 可独立执行
- 验证：migration 执行成功，资源相关表与约束创建成功
- 完成后解锁：`BE-P0-02-03`

#### BE-P0-02-03

- 状态：`planned`
- 目标：为 `resource` 模块新增 PostgreSQL data-access 层
- 前置依赖：`BE-P0-02-02`
- 操作范围：resource repository/data-access
- 预期产出：资源模块可经 PostgreSQL 读写主数据
- 验证：资源模块测试可在 PostgreSQL 路径运行
- 完成后解锁：`BE-P0-02-04`

#### BE-P0-02-04

- 状态：`planned`
- 目标：切换 `resource` service 到 PostgreSQL accepted path
- 前置依赖：`BE-P0-02-03`
- 操作范围：resource service、配置驱动、引用校验逻辑
- 预期产出：资源模块默认 accepted path 不再依赖 `app-store`
- 验证：资源相关 unit/integration/e2e 通过
- 完成后解锁：`BE-P0-02-05`

#### BE-P0-02-05

- 状态：`planned`
- 目标：完成批次 2 本机回归与文档记录
- 前置依赖：`BE-P0-02-04`
- 操作范围：构建、测试、重启持久化、状态记录
- 预期产出：批次 2 完成记录与验证结果入档
- 验证：`docker compose build api`、相关 e2e、重启后数据保留、文档更新
- 完成后解锁：`QA-P0-01-01`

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

- 状态：`planned`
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

- 资源中心页组执行顺序固定为：`资源中心 -> 无人机管理 -> 机场管理 -> 负载管理 -> 飞手管理`
- 每页均拆为：原型核对 -> 原生替换 -> 构建与路由验证 -> 文档记录
- 推荐任务编号：`FE-P1-01-01` 至 `FE-P1-01-05`

### FE-P1-02 系统管理 / workflow / algorithm 页组

- 算法中心执行顺序固定为：`算法仓库 -> 算法详情 -> 算法应用`
- 工单设置执行顺序固定为：`工单规则 -> 超时设置 -> 流程设置 -> 新增流程 -> 事件等级说明`
- 系统管理执行顺序固定为：`组织部门管理 -> 用户管理 -> 角色管理 -> 岗位管理 -> 用户组管理 -> 字典管理 -> 菜单管理 -> 配置管理 -> 登录日志 -> 操作日志`
- 每页均拆为：原型核对 -> 原生替换 -> 构建与路由验证 -> 文档记录
- 推荐任务编号：`FE-P1-02-01` 起，按页面顺序连续编号

### BE-P1-01 PostgreSQL 批次 3/4

- 批次 3 固定拆分为：`范围确认 -> migration -> route data-access -> flight-task data-access -> service 切换 -> 回归记录`
- 批次 4 固定拆分为：`范围确认 -> migration -> workflow data-access -> alarm/work-order data-access -> service 切换 -> 主链路回归 -> 文档记录`
- 推荐任务编号：`BE-P1-01-01` 至 `BE-P1-01-12`

### BE-P1-02 PostgreSQL 批次 5/6

- 批次 5 固定拆分为：`算法/媒体范围确认 -> migration -> algorithm data-access -> media data-access -> service 切换 -> 回归记录`
- 批次 6 固定拆分为：`实时/时序范围确认 -> migration -> ingest/realtime/events/audit data-access -> service 切换 -> 缩量验证 -> 文档记录`
- 推荐任务编号：`BE-P1-02-01` 至 `BE-P1-02-12`

## P2 原子任务

### ARCH-P2-01

- 固定拆分为：`边界确认 -> Redis 热状态落地 -> Timescale 时序落地 -> queue-backed event bus 落地 -> 兼容性验证 -> 文档记录`

### OPS-P2-01

- 固定拆分为：`压测方案 -> 环境准备 -> ingest 压测 -> hot-state 压测 -> 历史查询压测 -> 故障恢复测试 -> 结果归档`

### INT-P2-01

- 固定拆分为：`真机接入边界确认 -> 地图能力接入 -> 算法服务接入 -> 联调验证 -> 验收与回退方案`

## 自动执行建议

后续若按代理方式执行，建议使用以下粒度：

- 一次只领取一个原子任务编号
- 先完成该任务的代码或文档变更
- 再完成该任务自己的最小验证
- 最后更新 `docs/status/test-log.md` 与必要状态文档

不建议一次跨多个页组或跨多个数据库批次混做，否则会破坏当前 backlog 的串行依赖关系。
