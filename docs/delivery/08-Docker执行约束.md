# Docker 执行约束

## 目的

本项目的 accepted runtime path 与 accepted validation path 均为 Docker。

这意味着：

- 运行不依赖本地 Node、pnpm、`node_modules` 或本地服务状态
- 后续实现、验证、回归、交付均以容器内执行结果为准
- 不应因为本地环境缺失而中断任务推进，只要 Docker 路径可执行，就应继续按 Docker 路径完成

## 强制规则

### 1. 所有运行在 Docker 内完成

以下动作必须在 Docker 内完成，不以本地命令结果作为 accepted result：

- 启动服务
- 构建镜像
- 前后端 build
- 单元测试、集成测试、e2e
- migration 执行
- OpenAPI 校验
- smoke test 与交付验收验证

推荐命令形态：

- `docker compose up --build`
- `docker compose build web`
- `docker compose build api`
- `docker compose exec api ...`
- `docker run --rm uav-platform2-web ...`
- `docker run --rm uav-platform2-api ...`

### 2. 本地环境只用于辅助开发，不作为验收依据

允许使用本地环境做以下事情：

- 查看和编辑代码、文档
- 静态搜索、diff、日志阅读
- 临时分析问题

但以下内容不应作为项目完成或阻塞的判断依据：

- 本地 `pnpm install` 是否成功
- 本地 `node_modules` 是否完整
- 本地 `pnpm test` / `pnpm build` 是否可运行
- 本地机器是否已安装某个前端或后端工具链

### 3. Docker 结果优先

若本地执行结果与 Docker 执行结果不一致，以 Docker 结果为准。

具体处理原则：

- 本地失败、Docker 成功：不视为项目阻塞
- 本地成功、Docker 失败：视为项目未完成，应继续修复 Docker 路径
- 若 Docker 失败，优先修复 Dockerfile、Compose、镜像依赖或容器内执行链路

### 4. 记录验证结果时必须写 Docker 命令

更新 `docs/status/test-log.md`、`docs/status/current.md` 或其他交付文档时，应记录 Docker 内实际执行的命令与结果，不使用本地命令冒充正式验证。

### 5. 新任务默认继承本规则

后续所有 backlog、原子任务、代理执行任务，默认继承本规则；除非项目文档明确新增例外，否则不得把“先装本地环境”作为前置条件。

### 6. 若用户明确要求先完成 Docker 验证，人工验收可后置

若用户明确指定“先 Docker 验证，人工验收后做”，则：

- 自动执行链只以 Docker 内构建、测试、运行结果作为当前通过标准
- 原型对照、视觉核对、交互人工验收可后置为人工事项
- 后置的人工验收不应阻断后续自动执行主线
- 但必须在状态文档中明确记录“Docker 已通过、人工验收待后续补做”

## 执行建议

- 前端验证优先使用 `docker compose build web`
- 后端验证优先使用 `docker compose build api`
- 需要进入容器补充验证时，优先使用 `docker compose exec` 或 `docker run --rm`
- 若 Docker Desktop 出现异常，优先参考 `docs/delivery/07-Docker运行时异常处理.md`

## 当前项目备注

- 2026-03-24 起，本项目已明确将“运行不依赖本地环境，所有执行在 Docker 内完成”固化为项目规则
- 为降低无关 workspace 依赖对前端镜像构建的影响，`infra/docker/web.Dockerfile` 已收敛为仅安装 `@uav/web...` 所需依赖
