CREATE TABLE IF NOT EXISTS event_levels (
    id              VARCHAR(64) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL UNIQUE,
    severity        INTEGER NOT NULL UNIQUE,
    timeout         VARCHAR(20) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS workflow_rules (
    id              VARCHAR(64) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL UNIQUE,
    target          VARCHAR(100) NOT NULL,
    enabled         BOOLEAN NOT NULL DEFAULT TRUE,
    condition_json  JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS workflow_templates (
    id              VARCHAR(64) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL UNIQUE,
    steps           INTEGER NOT NULL,
    timeout         VARCHAR(20) NOT NULL,
    definition_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS alarm_events (
    id               VARCHAR(64) PRIMARY KEY,
    task_id          VARCHAR(64),
    drone_id         VARCHAR(64),
    event_level_id   VARCHAR(64) NOT NULL,
    workflow_rule_id VARCHAR(64),
    title            VARCHAR(200) NOT NULL,
    status           VARCHAR(20) NOT NULL,
    verified_at      TIMESTAMPTZ,
    raised_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    closed_at        TIMESTAMPTZ,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_alarm_events_task FOREIGN KEY (task_id) REFERENCES flight_tasks(id) ON DELETE SET NULL,
    CONSTRAINT fk_alarm_events_drone FOREIGN KEY (drone_id) REFERENCES drones(id) ON DELETE SET NULL,
    CONSTRAINT fk_alarm_events_event_level FOREIGN KEY (event_level_id) REFERENCES event_levels(id) ON DELETE RESTRICT,
    CONSTRAINT fk_alarm_events_workflow_rule FOREIGN KEY (workflow_rule_id) REFERENCES workflow_rules(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS work_orders (
    id                   VARCHAR(64) PRIMARY KEY,
    title                VARCHAR(200) NOT NULL,
    assignee_name        VARCHAR(100) NOT NULL,
    status               VARCHAR(20) NOT NULL,
    alarm_id             VARCHAR(64),
    event_level_id       VARCHAR(64),
    workflow_template_id VARCHAR(64),
    workflow_rule_id     VARCHAR(64),
    completed_at         TIMESTAMPTZ,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_work_orders_alarm FOREIGN KEY (alarm_id) REFERENCES alarm_events(id) ON DELETE SET NULL,
    CONSTRAINT fk_work_orders_event_level FOREIGN KEY (event_level_id) REFERENCES event_levels(id) ON DELETE SET NULL,
    CONSTRAINT fk_work_orders_workflow_template FOREIGN KEY (workflow_template_id) REFERENCES workflow_templates(id) ON DELETE SET NULL,
    CONSTRAINT fk_work_orders_workflow_rule FOREIGN KEY (workflow_rule_id) REFERENCES workflow_rules(id) ON DELETE SET NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_work_orders_alarm_id_not_null ON work_orders(alarm_id) WHERE alarm_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_alarm_events_status ON alarm_events(status);
CREATE INDEX IF NOT EXISTS idx_alarm_events_raised_at ON alarm_events(raised_at DESC);
CREATE INDEX IF NOT EXISTS idx_alarm_events_event_level_id ON alarm_events(event_level_id);
CREATE INDEX IF NOT EXISTS idx_work_orders_status ON work_orders(status);
CREATE INDEX IF NOT EXISTS idx_work_orders_assignee_name ON work_orders(assignee_name);

INSERT INTO event_levels (id, name, severity, timeout, created_at, updated_at)
VALUES
    ('level-01', '一级事件', 1, '10m', NOW(), NOW()),
    ('level-02', '二级事件', 2, '20m', NOW(), NOW()),
    ('level-03', '三级事件', 3, '30m', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO workflow_rules (id, name, target, enabled, condition_json, created_at, updated_at)
VALUES
    ('rule-01', '高等级 15 分钟升级', '高等级告警', TRUE, '{}'::jsonb, NOW(), NOW()),
    ('rule-02', '中等级告警自动派单', '中等级告警', TRUE, '{}'::jsonb, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO workflow_templates (id, name, steps, timeout, definition_json, created_at, updated_at)
VALUES
    ('wf-01', '高等级告警处置', 5, '15m', '{}'::jsonb, NOW(), NOW()),
    ('wf-02', '一般巡检异常', 3, '30m', '{}'::jsonb, NOW(), NOW()),
    ('wf-03', '设备故障升级', 4, '20m', '{}'::jsonb, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO alarm_events (
    id,
    task_id,
    drone_id,
    event_level_id,
    workflow_rule_id,
    title,
    status,
    verified_at,
    raised_at,
    closed_at,
    created_at,
    updated_at
)
VALUES
    ('alarm-01', 'task-01', 'drone-01', 'level-01', NULL, '航线偏移', '待核实', NULL, NOW() - INTERVAL '40 minutes', NULL, NOW(), NOW()),
    ('alarm-02', 'task-02', 'drone-01', 'level-02', 'rule-02', '电池电量过低', '已核实', NOW() - INTERVAL '18 minutes', NOW() - INTERVAL '25 minutes', NULL, NOW(), NOW()),
    ('alarm-03', 'task-03', 'drone-03', 'level-01', 'rule-01', '禁飞区靠近', '已升级', NOW() - INTERVAL '35 minutes', NOW() - INTERVAL '42 minutes', NULL, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO work_orders (
    id,
    title,
    assignee_name,
    status,
    alarm_id,
    event_level_id,
    workflow_template_id,
    workflow_rule_id,
    completed_at,
    created_at,
    updated_at
)
VALUES
    ('wo-01', '核实航线偏移', '李沐', '待处理', NULL, NULL, NULL, NULL, NULL, NOW(), NOW()),
    ('wo-02', '复核电池告警', '张静', '处理中', NULL, NULL, NULL, NULL, NULL, NOW(), NOW()),
    ('wo-03', '处置禁飞区靠近', '李沐', '待处理', 'alarm-03', 'level-01', 'wf-01', 'rule-01', NULL, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;
