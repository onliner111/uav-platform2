# PowerDesigner 导入说明

## 目标

为便于图形化查看项目数据库结构，仓库内提供了一份适用于 PowerDesigner 逆向导入的 PostgreSQL DDL 脚本。

导入文件：
- [powerdesigner-import-postgresql.sql](C:\codex\uav-platform2\docs\architecture\powerdesigner-import-postgresql.sql)
- [powerdesigner-import-postgresql-cn.sql](C:\codex\uav-platform2\docs\architecture\powerdesigner-import-postgresql-cn.sql)
- [powerdesigner-import-postgresql-code-en-name-cn.sql](C:\codex\uav-platform2\docs\architecture\powerdesigner-import-postgresql-code-en-name-cn.sql)

相关基线文档：
- [项目 ER 图](C:\codex\uav-platform2\docs\architecture\er-diagram.md)
- [数据库表设计草案](C:\codex\uav-platform2\docs\architecture\database-schema-draft.md)

## 推荐导入方式

在 PowerDesigner 中使用数据库脚本逆向工程：

1. 新建或打开一个 PDM 项目
2. 选择 `File -> Reverse Engineer -> Database...`
3. DBMS 选择 `PostgreSQL`
4. 选择脚本文件 `docs/architecture/powerdesigner-import-postgresql.sql`
5. 执行逆向导入
6. 导入后按模块整理布局：
   - 组织权限
   - 资源中心
   - 任务航线
   - 告警工单
   - 算法媒体
   - 实时与回放

如果你更关心图形化阅读而不是数据库执行风格，优先导入中文命名版：

1. 新建或打开一个 PDM 项目
2. 选择 `File -> Reverse Engineer -> Database...`
3. DBMS 选择 `PostgreSQL`
4. 选择脚本文件 `docs/architecture/powerdesigner-import-postgresql-cn.sql`
5. 执行逆向导入

导入后图中看到的将是中文实体名和中文字段名。

如果你希望更接近 PowerDesigner 常见建模习惯：
- `Name` 用中文
- `Code` 用英文

优先尝试导入这一份：

1. 新建或打开一个 PDM 项目
2. 选择 `File -> Reverse Engineer -> Database...`
3. DBMS 选择 `PostgreSQL`
4. 选择脚本文件 `docs/architecture/powerdesigner-import-postgresql-code-en-name-cn.sql`
5. 执行逆向导入

这份脚本采用：
- 表名/字段名：英文数据库标识
- `COMMENT ON TABLE / COLUMN`：中文业务名称

说明：
- 在 PowerDesigner 的逆向工程里，`Code` 通常来自数据库对象标识符，这一部分会保持英文。
- 中文名称通过注释提供，便于在导入后作为业务阅读基线使用。
- 若你的 PowerDesigner 当前 DBMS 模板没有把注释映射到 `Name`，那么它至少会保留到 `Comment`；这时可以再基于同一份脚本做一次小范围模板调整或批量映射。

## 说明

- 这份脚本更适合 PowerDesigner 生成图形化 PDM，而不是直接作为生产库初始化脚本。
- 为了提高导入稳定性，脚本采用了较通用的 PostgreSQL DDL 写法。
- `telemetry_track_points` 的 TimescaleDB hypertable 设置仅以注释给出，避免影响 PowerDesigner 解析。
- 当前仓库还没有生成原生 `.pdm` 文件；这份 SQL 脚本是更稳妥、也更容易持续维护的交换格式。
- 英文版更适合后续真正迁移到数据库；中文版更适合 PowerDesigner 图形化阅读和评审。
- “Code 英文 / Name 中文”版更适合 PowerDesigner 建模习惯和数据库实现之间的折中。

## 后续建议

- 如果团队确认这套实体关系没有大的方向性调整，可以在 PowerDesigner 中继续补：
  - 表备注
  - 字段备注
  - 命名规范
  - 索引说明
  - 分区/时序策略
- 后续数据库迁移正式落地时，应以 migration 文件为准，再反向同步更新这份导入脚本。
