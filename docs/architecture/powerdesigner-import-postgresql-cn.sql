-- UAV Platform PowerDesigner import script (Chinese naming version)
-- Recommended use: PowerDesigner reverse engineering for graphical review
-- Note: This file is primarily for modeling readability, not direct production initialization

CREATE TABLE "部门" (
    "部门ID"            VARCHAR(36) PRIMARY KEY,
    "部门名称"          VARCHAR(100) NOT NULL,
    "负责人名称"        VARCHAR(50),
    "状态"              VARCHAR(20) NOT NULL DEFAULT 'active',
    "创建时间"          TIMESTAMPTZ NOT NULL,
    "更新时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "uq_部门_部门名称" UNIQUE ("部门名称")
);

CREATE TABLE "角色" (
    "角色ID"            VARCHAR(36) PRIMARY KEY,
    "角色名称"          VARCHAR(100) NOT NULL,
    "权限范围"          VARCHAR(50) NOT NULL,
    "备注"              TEXT,
    "创建时间"          TIMESTAMPTZ NOT NULL,
    "更新时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "uq_角色_角色名称" UNIQUE ("角色名称")
);

CREATE TABLE "菜单" (
    "菜单ID"            VARCHAR(36) PRIMARY KEY,
    "菜单名称"          VARCHAR(100) NOT NULL,
    "权限标识"          VARCHAR(100) NOT NULL,
    "路由路径"          VARCHAR(255),
    "父菜单ID"          VARCHAR(36),
    "排序号"            INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "uq_菜单_权限标识" UNIQUE ("权限标识"),
    CONSTRAINT "fk_菜单_父菜单" FOREIGN KEY ("父菜单ID") REFERENCES "菜单"("菜单ID")
);

CREATE TABLE "用户" (
    "用户ID"            VARCHAR(36) PRIMARY KEY,
    "登录账号"          VARCHAR(100) NOT NULL,
    "显示名称"          VARCHAR(100) NOT NULL,
    "密码摘要"          VARCHAR(255) NOT NULL,
    "部门ID"            VARCHAR(36) NOT NULL,
    "角色ID"            VARCHAR(36) NOT NULL,
    "状态"              VARCHAR(20) NOT NULL,
    "最近登录时间"      TIMESTAMPTZ,
    "创建时间"          TIMESTAMPTZ NOT NULL,
    "更新时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "uq_用户_登录账号" UNIQUE ("登录账号"),
    CONSTRAINT "fk_用户_部门" FOREIGN KEY ("部门ID") REFERENCES "部门"("部门ID"),
    CONSTRAINT "fk_用户_角色" FOREIGN KEY ("角色ID") REFERENCES "角色"("角色ID")
);

CREATE TABLE "角色菜单授权" (
    "角色ID"            VARCHAR(36) NOT NULL,
    "菜单ID"            VARCHAR(36) NOT NULL,
    "创建时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "pk_角色菜单授权" PRIMARY KEY ("角色ID", "菜单ID"),
    CONSTRAINT "fk_角色菜单授权_角色" FOREIGN KEY ("角色ID") REFERENCES "角色"("角色ID"),
    CONSTRAINT "fk_角色菜单授权_菜单" FOREIGN KEY ("菜单ID") REFERENCES "菜单"("菜单ID")
);

CREATE TABLE "机场" (
    "机场ID"            VARCHAR(36) PRIMARY KEY,
    "机场名称"          VARCHAR(100) NOT NULL,
    "所在城市"          VARCHAR(100) NOT NULL,
    "机位数"            INTEGER NOT NULL DEFAULT 0,
    "经度"              NUMERIC(10,6),
    "纬度"              NUMERIC(10,6),
    "状态"              VARCHAR(20) NOT NULL DEFAULT 'active',
    "创建时间"          TIMESTAMPTZ NOT NULL,
    "更新时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "uq_机场_机场名称" UNIQUE ("机场名称")
);

CREATE TABLE "负载" (
    "负载ID"            VARCHAR(36) PRIMARY KEY,
    "负载名称"          VARCHAR(100) NOT NULL,
    "负载类型"          VARCHAR(50) NOT NULL,
    "库存数量"          INTEGER NOT NULL DEFAULT 0,
    "状态"              VARCHAR(20) NOT NULL DEFAULT 'active',
    "创建时间"          TIMESTAMPTZ NOT NULL,
    "更新时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "uq_负载_负载名称" UNIQUE ("负载名称")
);

CREATE TABLE "飞手" (
    "飞手ID"            VARCHAR(36) PRIMARY KEY,
    "姓名"              VARCHAR(100) NOT NULL,
    "等级"              VARCHAR(50) NOT NULL,
    "状态"              VARCHAR(20) NOT NULL,
    "联系电话"          VARCHAR(30),
    "创建时间"          TIMESTAMPTZ NOT NULL,
    "更新时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "uq_飞手_姓名" UNIQUE ("姓名")
);

CREATE TABLE "无人机" (
    "无人机ID"          VARCHAR(36) PRIMARY KEY,
    "设备编码"          VARCHAR(100) NOT NULL,
    "机型"              VARCHAR(100) NOT NULL,
    "所属机场ID"        VARCHAR(36) NOT NULL,
    "当前负载ID"        VARCHAR(36),
    "状态"              VARCHAR(20) NOT NULL,
    "序列号"            VARCHAR(100),
    "创建时间"          TIMESTAMPTZ NOT NULL,
    "更新时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "uq_无人机_设备编码" UNIQUE ("设备编码"),
    CONSTRAINT "uq_无人机_序列号" UNIQUE ("序列号"),
    CONSTRAINT "fk_无人机_机场" FOREIGN KEY ("所属机场ID") REFERENCES "机场"("机场ID"),
    CONSTRAINT "fk_无人机_负载" FOREIGN KEY ("当前负载ID") REFERENCES "负载"("负载ID")
);

CREATE TABLE "航线" (
    "航线ID"            VARCHAR(36) PRIMARY KEY,
    "航线名称"          VARCHAR(100) NOT NULL,
    "航线形态"          VARCHAR(20) NOT NULL,
    "航点数量"          INTEGER NOT NULL DEFAULT 0,
    "状态"              VARCHAR(20) NOT NULL DEFAULT 'draft',
    "创建时间"          TIMESTAMPTZ NOT NULL,
    "更新时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "uq_航线_航线名称" UNIQUE ("航线名称")
);

CREATE TABLE "航点" (
    "航点ID"            VARCHAR(36) PRIMARY KEY,
    "航线ID"            VARCHAR(36) NOT NULL,
    "序号"              INTEGER NOT NULL,
    "经度"              NUMERIC(10,6) NOT NULL,
    "纬度"              NUMERIC(10,6) NOT NULL,
    "高度"              NUMERIC(8,2) NOT NULL,
    "动作"              VARCHAR(50),
    CONSTRAINT "uq_航点_航线序号" UNIQUE ("航线ID", "序号"),
    CONSTRAINT "fk_航点_航线" FOREIGN KEY ("航线ID") REFERENCES "航线"("航线ID")
);

CREATE TABLE "飞行任务" (
    "任务ID"            VARCHAR(36) PRIMARY KEY,
    "任务名称"          VARCHAR(100) NOT NULL,
    "航线ID"            VARCHAR(36) NOT NULL,
    "无人机ID"          VARCHAR(36) NOT NULL,
    "起飞机场ID"        VARCHAR(36) NOT NULL,
    "飞手ID"            VARCHAR(36),
    "状态"              VARCHAR(20) NOT NULL,
    "计划执行时间"      TIMESTAMPTZ,
    "实际开始时间"      TIMESTAMPTZ,
    "实际结束时间"      TIMESTAMPTZ,
    "创建人用户ID"      VARCHAR(36) NOT NULL,
    "创建时间"          TIMESTAMPTZ NOT NULL,
    "更新时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "fk_飞行任务_航线" FOREIGN KEY ("航线ID") REFERENCES "航线"("航线ID"),
    CONSTRAINT "fk_飞行任务_无人机" FOREIGN KEY ("无人机ID") REFERENCES "无人机"("无人机ID"),
    CONSTRAINT "fk_飞行任务_机场" FOREIGN KEY ("起飞机场ID") REFERENCES "机场"("机场ID"),
    CONSTRAINT "fk_飞行任务_飞手" FOREIGN KEY ("飞手ID") REFERENCES "飞手"("飞手ID"),
    CONSTRAINT "fk_飞行任务_创建人" FOREIGN KEY ("创建人用户ID") REFERENCES "用户"("用户ID")
);

CREATE TABLE "飞行记录" (
    "飞行记录ID"        VARCHAR(36) PRIMARY KEY,
    "任务ID"            VARCHAR(36) NOT NULL,
    "无人机ID"          VARCHAR(36) NOT NULL,
    "开始时间"          TIMESTAMPTZ NOT NULL,
    "结束时间"          TIMESTAMPTZ,
    "执行结果"          VARCHAR(50),
    "飞行距离千米"      NUMERIC(10,2),
    "飞行时长分钟"      INTEGER,
    "创建时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "fk_飞行记录_任务" FOREIGN KEY ("任务ID") REFERENCES "飞行任务"("任务ID"),
    CONSTRAINT "fk_飞行记录_无人机" FOREIGN KEY ("无人机ID") REFERENCES "无人机"("无人机ID")
);

CREATE TABLE "事件等级" (
    "事件等级ID"        VARCHAR(36) PRIMARY KEY,
    "等级名称"          VARCHAR(100) NOT NULL,
    "严重级别"          INTEGER NOT NULL,
    "响应时限分钟"      INTEGER NOT NULL,
    "创建时间"          TIMESTAMPTZ NOT NULL,
    "更新时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "uq_事件等级_等级名称" UNIQUE ("等级名称")
);

CREATE TABLE "工单规则" (
    "工单规则ID"        VARCHAR(36) PRIMARY KEY,
    "规则名称"          VARCHAR(100) NOT NULL,
    "适用目标"          VARCHAR(100) NOT NULL,
    "是否启用"          BOOLEAN NOT NULL DEFAULT TRUE,
    "规则条件JSON"      JSONB NOT NULL,
    "创建时间"          TIMESTAMPTZ NOT NULL,
    "更新时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "uq_工单规则_规则名称" UNIQUE ("规则名称")
);

CREATE TABLE "流程模板" (
    "流程模板ID"        VARCHAR(36) PRIMARY KEY,
    "模板名称"          VARCHAR(100) NOT NULL,
    "步骤数"            INTEGER NOT NULL,
    "处理时限分钟"      INTEGER NOT NULL,
    "流程定义JSON"      JSONB NOT NULL,
    "创建时间"          TIMESTAMPTZ NOT NULL,
    "更新时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "uq_流程模板_模板名称" UNIQUE ("模板名称")
);

CREATE TABLE "算法" (
    "算法ID"            VARCHAR(36) PRIMARY KEY,
    "算法名称"          VARCHAR(100) NOT NULL,
    "版本号"            VARCHAR(50) NOT NULL,
    "状态"              VARCHAR(20) NOT NULL,
    "Provider标识"      VARCHAR(100),
    "创建时间"          TIMESTAMPTZ NOT NULL,
    "更新时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "uq_算法_算法名称" UNIQUE ("算法名称")
);

CREATE TABLE "算法运行" (
    "算法运行ID"        VARCHAR(36) PRIMARY KEY,
    "算法ID"            VARCHAR(36) NOT NULL,
    "任务ID"            VARCHAR(36),
    "无人机ID"          VARCHAR(36),
    "应用场景"          VARCHAR(100) NOT NULL,
    "状态"              VARCHAR(20) NOT NULL,
    "结果摘要"          TEXT,
    "开始时间"          TIMESTAMPTZ,
    "结束时间"          TIMESTAMPTZ,
    "创建时间"          TIMESTAMPTZ NOT NULL,
    "更新时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "fk_算法运行_算法" FOREIGN KEY ("算法ID") REFERENCES "算法"("算法ID"),
    CONSTRAINT "fk_算法运行_任务" FOREIGN KEY ("任务ID") REFERENCES "飞行任务"("任务ID"),
    CONSTRAINT "fk_算法运行_无人机" FOREIGN KEY ("无人机ID") REFERENCES "无人机"("无人机ID")
);

CREATE TABLE "告警事件" (
    "告警ID"            VARCHAR(36) PRIMARY KEY,
    "任务ID"            VARCHAR(36),
    "无人机ID"          VARCHAR(36),
    "算法运行ID"        VARCHAR(36),
    "事件等级ID"        VARCHAR(36) NOT NULL,
    "工单规则ID"        VARCHAR(36),
    "告警标题"          VARCHAR(200) NOT NULL,
    "状态"              VARCHAR(20) NOT NULL,
    "核实人用户ID"      VARCHAR(36),
    "核实时间"          TIMESTAMPTZ,
    "触发时间"          TIMESTAMPTZ NOT NULL,
    "关闭时间"          TIMESTAMPTZ,
    "原始载荷JSON"      JSONB,
    "创建时间"          TIMESTAMPTZ NOT NULL,
    "更新时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "fk_告警事件_任务" FOREIGN KEY ("任务ID") REFERENCES "飞行任务"("任务ID"),
    CONSTRAINT "fk_告警事件_无人机" FOREIGN KEY ("无人机ID") REFERENCES "无人机"("无人机ID"),
    CONSTRAINT "fk_告警事件_算法运行" FOREIGN KEY ("算法运行ID") REFERENCES "算法运行"("算法运行ID"),
    CONSTRAINT "fk_告警事件_事件等级" FOREIGN KEY ("事件等级ID") REFERENCES "事件等级"("事件等级ID"),
    CONSTRAINT "fk_告警事件_工单规则" FOREIGN KEY ("工单规则ID") REFERENCES "工单规则"("工单规则ID"),
    CONSTRAINT "fk_告警事件_核实人" FOREIGN KEY ("核实人用户ID") REFERENCES "用户"("用户ID")
);

CREATE TABLE "工单" (
    "工单ID"            VARCHAR(36) PRIMARY KEY,
    "来源告警ID"        VARCHAR(36) NOT NULL,
    "任务ID"            VARCHAR(36),
    "流程模板ID"        VARCHAR(36),
    "办理人用户ID"      VARCHAR(36),
    "状态"              VARCHAR(20) NOT NULL,
    "SLA到期时间"       TIMESTAMPTZ,
    "办结时间"          TIMESTAMPTZ,
    "创建时间"          TIMESTAMPTZ NOT NULL,
    "更新时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "uq_工单_来源告警" UNIQUE ("来源告警ID"),
    CONSTRAINT "fk_工单_来源告警" FOREIGN KEY ("来源告警ID") REFERENCES "告警事件"("告警ID"),
    CONSTRAINT "fk_工单_任务" FOREIGN KEY ("任务ID") REFERENCES "飞行任务"("任务ID"),
    CONSTRAINT "fk_工单_流程模板" FOREIGN KEY ("流程模板ID") REFERENCES "流程模板"("流程模板ID"),
    CONSTRAINT "fk_工单_办理人" FOREIGN KEY ("办理人用户ID") REFERENCES "用户"("用户ID")
);

CREATE TABLE "媒体资产" (
    "媒体资产ID"        VARCHAR(36) PRIMARY KEY,
    "无人机ID"          VARCHAR(36) NOT NULL,
    "任务ID"            VARCHAR(36),
    "告警ID"            VARCHAR(36),
    "算法运行ID"        VARCHAR(36),
    "媒体类型"          VARCHAR(20) NOT NULL,
    "存储桶"            VARCHAR(100) NOT NULL,
    "对象键"            VARCHAR(255) NOT NULL,
    "访问地址"          TEXT NOT NULL,
    "采集时间"          TIMESTAMPTZ NOT NULL,
    "状态"              VARCHAR(20) NOT NULL,
    "创建时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "uq_媒体资产_对象键" UNIQUE ("对象键"),
    CONSTRAINT "fk_媒体资产_无人机" FOREIGN KEY ("无人机ID") REFERENCES "无人机"("无人机ID"),
    CONSTRAINT "fk_媒体资产_任务" FOREIGN KEY ("任务ID") REFERENCES "飞行任务"("任务ID"),
    CONSTRAINT "fk_媒体资产_告警" FOREIGN KEY ("告警ID") REFERENCES "告警事件"("告警ID"),
    CONSTRAINT "fk_媒体资产_算法运行" FOREIGN KEY ("算法运行ID") REFERENCES "算法运行"("算法运行ID")
);

CREATE TABLE "无人机实时状态" (
    "无人机ID"          VARCHAR(36) PRIMARY KEY,
    "当前任务ID"        VARCHAR(36),
    "是否在线"          BOOLEAN NOT NULL,
    "电量"              INTEGER NOT NULL,
    "速度"              NUMERIC(8,2) NOT NULL,
    "朝向"              NUMERIC(8,2) NOT NULL,
    "信号强度"          INTEGER NOT NULL,
    "经度"              NUMERIC(10,6) NOT NULL,
    "纬度"              NUMERIC(10,6) NOT NULL,
    "高度"              NUMERIC(8,2) NOT NULL,
    "上报时间"          TIMESTAMPTZ NOT NULL,
    "更新时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "fk_无人机实时状态_无人机" FOREIGN KEY ("无人机ID") REFERENCES "无人机"("无人机ID"),
    CONSTRAINT "fk_无人机实时状态_任务" FOREIGN KEY ("当前任务ID") REFERENCES "飞行任务"("任务ID")
);

CREATE TABLE "遥测轨迹点" (
    "轨迹点ID"          BIGSERIAL PRIMARY KEY,
    "无人机ID"          VARCHAR(36) NOT NULL,
    "任务ID"            VARCHAR(36),
    "上报时间"          TIMESTAMPTZ NOT NULL,
    "电量"              INTEGER NOT NULL,
    "速度"              NUMERIC(8,2) NOT NULL,
    "朝向"              NUMERIC(8,2) NOT NULL,
    "信号强度"          INTEGER NOT NULL,
    "经度"              NUMERIC(10,6) NOT NULL,
    "纬度"              NUMERIC(10,6) NOT NULL,
    "高度"              NUMERIC(8,2) NOT NULL,
    CONSTRAINT "fk_遥测轨迹点_无人机" FOREIGN KEY ("无人机ID") REFERENCES "无人机"("无人机ID"),
    CONSTRAINT "fk_遥测轨迹点_任务" FOREIGN KEY ("任务ID") REFERENCES "飞行任务"("任务ID")
);

CREATE TABLE "事件回放记录" (
    "事件ID"            VARCHAR(36) PRIMARY KEY,
    "主题"              VARCHAR(100) NOT NULL,
    "类型"              VARCHAR(100) NOT NULL,
    "来源服务"          VARCHAR(100) NOT NULL,
    "关联实体ID"        VARCHAR(36),
    "事件时间"          TIMESTAMPTZ NOT NULL,
    "事件载荷JSON"      JSONB NOT NULL
);

CREATE TABLE "审计日志" (
    "审计日志ID"        VARCHAR(36) PRIMARY KEY,
    "操作人用户ID"      VARCHAR(36),
    "动作"              VARCHAR(200) NOT NULL,
    "目标类型"          VARCHAR(100) NOT NULL,
    "目标实体ID"        VARCHAR(36),
    "内容JSON"          JSONB,
    "创建时间"          TIMESTAMPTZ NOT NULL,
    CONSTRAINT "fk_审计日志_操作人" FOREIGN KEY ("操作人用户ID") REFERENCES "用户"("用户ID")
);

-- TimescaleDB recommendation:
-- SELECT create_hypertable('"遥测轨迹点"', '"上报时间"');
