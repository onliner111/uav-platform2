# Docker 运行时异常处理

## 适用场景

当系统代码构建和测试正常，但 Docker 新容器无法真正启动时，优先参考本手册。

典型现象包括：

- `docker compose up -d` 长时间卡住
- `docker run --rm alpine:3.20 echo hi` 无法立即返回
- 新创建的容器状态停留在 `Created`
- `docker compose ps` 中只有旧容器正常，新容器没有进入 `Running`

## 已验证的故障特征

本项目在 Stage 12 验收阶段遇到过一次同类问题，确认表现为：

- 业务镜像可以正常 `build`
- API、Web 测试可以正常在构建流程内通过
- 新容器的 `StartedAt` 为空
- 新容器没有正常建立网络沙箱
- 问题不只影响本项目，也会影响 `alpine` 这类最小镜像

这说明问题更可能出在 Docker Desktop 运行时，而不是项目代码本身。

## 推荐排查顺序

### 1. 先确认是不是项目代码问题

按顺序执行：

1. `docker compose build`
2. `docker compose ps`
3. `docker compose logs api`
4. `docker compose logs web`

如果镜像能正常构建，但新容器始终起不来，就继续做最小化验证。

### 2. 做最小化容器验证

执行：

```powershell
docker run --rm alpine:3.20 echo hi
```

判断方法：

- 如果能立即输出 `hi`，说明 Docker 基础运行时正常，问题更可能在项目配置或镜像启动命令
- 如果这里也卡住，优先判断为 Docker Desktop 运行时异常

### 3. 检查容器状态

可执行：

```powershell
docker ps -a
docker inspect <container_id>
```

重点关注：

- `State.Status` 是否为 `created`
- `StartedAt` 是否为空
- 网络或 `SandboxID` 是否没有建立

### 4. 检查 Docker Desktop 诊断信息

可执行：

```powershell
docker desktop diagnose check
```

如果看到宿主环境异常，尤其是 WSL 或虚拟化相关报错，需要一并记录。

## 首选恢复方法

当最小化容器也无法启动时，优先执行：

```powershell
docker desktop restart
```

这是本项目已经验证有效的恢复动作。重启完成后，按下面顺序复核：

```powershell
docker run --rm alpine:3.20 echo hi
docker compose up -d --force-recreate api web nginx
docker compose ps
```

## 恢复后的验收步骤

Docker Desktop 重启后，建议至少完成以下检查：

1. `docker run --rm alpine:3.20 echo hi`
2. `docker compose up -d --force-recreate api web nginx`
3. `docker compose ps`
4. 访问 `http://127.0.0.1:3000/api/v1/health`
5. 访问 `http://127.0.0.1:8080/api/v1/health`
6. 访问 `http://127.0.0.1:8080`
7. 抽样验证一次数据写入后重启服务仍能保留

## 如果重启后仍未恢复

继续排查以下方向：

1. 检查 Docker Desktop 是否有资源不足或磁盘空间不足
2. 检查宿主机 WSL 是否异常
3. 检查 Windows 虚拟化能力是否被关闭
4. 查看 Docker Desktop 日志中是否只有容器注册动作，没有后续启动动作
5. 必要时重启宿主机后再次验证最小化容器

## 补充场景：Docker 内部磁盘空间不足

本项目后续又遇到过一类不同但相关的问题：

- `web`、`nginx` 容器重建后停在 `Created`
- `postgres` 持续重启
- `docker compose logs postgres` 中出现：
  - `No space left on device`

这类情况通常不是宿主机磁盘满，而是 Docker Desktop 自己的虚拟磁盘被镜像和构建缓存占满。

推荐处理顺序：

```powershell
docker system df
docker builder prune -af
docker image prune -af
docker desktop restart
docker compose up -d
docker compose ps
```

说明：

- `docker builder prune -af` 主要清理构建缓存
- `docker image prune -af` 主要清理未使用镜像
- 这两步不会删除正在运行容器绑定的业务数据卷，但会让后续镜像重新构建或重新拉取
- 如果 `postgres` 是由于空间不足无法写入 `postmaster.pid`，清理后通常需要重新启动或重建相关服务

## 项目内建议做法

- 遇到“新容器停在 `Created`”时，不要先怀疑业务代码
- 先做 `alpine` 最小化验证，再决定是否继续改项目配置
- 优先使用 `docker desktop restart` 恢复运行时
- 恢复后必须补做健康检查和数据持久化抽检
- 将本次现象和处理结果记录到 `docs/status/test-log.md`

## 备注

当前这台机器在诊断时还出现过 `wsl.exe` 返回 `0xffffffff` 的宿主环境警告。它没有阻止本次恢复，但如果 Docker Desktop 后续再次反复卡死，应优先检查宿主机 WSL 安装状态。
