# Current Status

## 当前阶段

- Stage 1 至 Stage 13 已完成，当前项目已具备交付基线
- 当前执行阶段：Stage 14
- 当前自动执行状态：仓库内可由 Docker 独立完成的规划任务已执行完毕；剩余任务集中在外部容量环境与真实集成条件
- Stage 14 总计划入口：`docs/stages/14-business-system-implementation.md`
- 项目执行约束：`docs/delivery/08-Docker执行约束.md`
- 后续任务统一清单：`docs/status/next-actions.md`
- 原子执行分拆：`docs/status/execution-breakdown.md`

## 已完成基线

- 当前交付基线已完成系统管理、资源中心、航线/飞行任务、告警到工单闭环、流程规则、算法中心等核心模块的交付范围
- `docker compose build api` 与 `docker compose build web` 已有绿色验证记录；API 当前验证记录已覆盖 27 条 e2e，并包含 OpenAPI 校验与 Nest build
- Docker 运行、nginx 转发、健康检查与重启后持久化已在当前环境完成验收
- 原生运行入口当前已覆盖登录、共享壳层、dashboard，以及全部 `/flight/*`、`/alarms*`、`/work-orders*`、`/resources*`、`/workflow*`、`/algorithm*`、`/admin*` 页面；其中 dashboard、任务管理、航线管理已有专用原生页，其余页面使用域内原生承载页
- PostgreSQL 批次 1 至批次 6 已完成 `auth / rbac / org-admin / resource / route / flight-task / workflow / alarm / work-order / algorithm / media / ingest / realtime / events / audit` 的 accepted path 切换，并已在 Docker 内通过 `postgres` 驱动验证
- API 已具备 `ingest`、`realtime`、`media`、`events/replay` 等缩量 scale-out foundation，并已在 Docker 内验证 Redis 热状态、Timescale hypertable 和 Redpanda queue-backed event bus 路径

## 当前执行重点

- 前端仍受 `docs/prototype/strict-prototype-mode.md` 约束，Axure 仍是页面结构与视觉验收的唯一标准
- 运行与验证受 `docs/delivery/08-Docker执行约束.md` 约束，所有 accepted 执行均以 Docker 内结果为准
- 当前执行口径已明确为“先 Docker 验证，人工验收后置”；前端页组的 Axure 人工验收由用户后续补做，不阻断自动执行主线
- 当前仓库内的本地自动执行链已经推进到 Stage 14 的可落地边界，剩余 `OPS-P2-01` 与 `INT-P2-01` 依赖外部容量环境、真实设备、地图与算法服务条件
- 后续继续推进时，应直接从 `docs/status/next-actions.md` 和 `docs/status/execution-breakdown.md` 中的 `blocked` 项读取解锁条件，而不是回退到本地环境假设

## 环境与风险

- 如果 Docker Desktop 再次出现新容器卡在 `Created`，优先按 `docs/delivery/07-Docker运行时异常处理.md` 处理
- 当前本地验证仅代表缩量结构正确性，不代表大规模机队容量结论
- 2026-03-24 已重新通过 Docker-only 验证：`docker compose build web --progress plain` 在容器内完成 `pnpm --filter @uav/web test --run` 和 `pnpm --filter @uav/web build`
- 2026-03-24 上述 web Docker 验证已扩展到 7 条 Vitest 用例，覆盖 dashboard、flight、alarms、resources、workflow、algorithm、admin 7 条原生壳层路由
- 2026-03-24 已通过 PostgreSQL 驱动的 Docker 验证：`docker compose run --rm -e PERSISTENCE_DRIVER=postgres api sh -lc "pnpm --filter @uav/api db:migrate && pnpm --filter @uav/api test:e2e"`
- 2026-03-24 已在新增 `003_batch3_route_task.sql` 后再次通过 PostgreSQL 驱动 Docker 验证，`route / flight-task` 的数据库路径与 26 条 API e2e 当前保持绿色
- 2026-03-24 已在新增 `004_batch4_alarm_workflow.sql` 后通过 PostgreSQL 驱动 Docker 验证，`workflow / alarm / work-order` 的数据库路径与 `task -> alarm -> work-order` 主链路当前保持绿色
- 2026-03-24 已在新增 `005_batch5_algorithm_media.sql` 与 `006_batch6_realtime_audit.sql` 后通过 PostgreSQL 驱动 Docker 验证；当前 27 条 API e2e 已覆盖算法、媒体、实时状态、事件回放与审计读取路径
- 2026-03-24 已在 Docker 内通过 `PERSISTENCE_DRIVER=postgres + HOT_STATE_DRIVER=redis + EVENT_BUS_DRIVER=redpanda` 组合验证；Redis 热状态、Timescale hypertable 与 Redpanda topic/message smoke 当前均有实测记录
- 2026-03-24 scale-out 最终验证在运行中的 Docker 栈内完成；若后续重新执行 fresh image rebuild，仍需关注外部 npm registry 抖动对 `docker compose build api` 的影响
- 为降低 Docker 构建时无关 workspace 依赖带来的 registry 抖动，`infra/docker/web.Dockerfile` 已收敛为 `pnpm install --filter @uav/web... --no-frozen-lockfile`
- 为避免 PostgreSQL 启动后缺表，`infra/docker/api.Dockerfile` 已在 `PERSISTENCE_DRIVER=postgres` 时自动执行 `db:migrate`
- 当前执行路径无仓库内代码级 blocker；剩余阻塞主要来自容量环境与外部集成条件
