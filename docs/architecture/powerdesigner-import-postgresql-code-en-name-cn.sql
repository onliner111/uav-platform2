-- UAV Platform PowerDesigner import script
-- Convention:
--   Code  = English database identifier
--   Name  = Chinese business name (stored in table/column comments for reverse-engineering readability)
-- Recommended DBMS: PostgreSQL

CREATE TABLE departments (
    id              VARCHAR(36) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    manager_name    VARCHAR(50),
    status          VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at      TIMESTAMPTZ NOT NULL,
    updated_at      TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_departments_name UNIQUE (name)
);
COMMENT ON TABLE departments IS '部门';
COMMENT ON COLUMN departments.id IS '部门ID';
COMMENT ON COLUMN departments.name IS '部门名称';
COMMENT ON COLUMN departments.manager_name IS '负责人名称';
COMMENT ON COLUMN departments.status IS '状态';
COMMENT ON COLUMN departments.created_at IS '创建时间';
COMMENT ON COLUMN departments.updated_at IS '更新时间';

CREATE TABLE roles (
    id              VARCHAR(36) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    scope           VARCHAR(50) NOT NULL,
    description     TEXT,
    created_at      TIMESTAMPTZ NOT NULL,
    updated_at      TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_roles_name UNIQUE (name)
);
COMMENT ON TABLE roles IS '角色';
COMMENT ON COLUMN roles.id IS '角色ID';
COMMENT ON COLUMN roles.name IS '角色名称';
COMMENT ON COLUMN roles.scope IS '权限范围';
COMMENT ON COLUMN roles.description IS '备注';
COMMENT ON COLUMN roles.created_at IS '创建时间';
COMMENT ON COLUMN roles.updated_at IS '更新时间';

CREATE TABLE menus (
    id              VARCHAR(36) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    permission_key  VARCHAR(100) NOT NULL,
    path            VARCHAR(255),
    parent_id       VARCHAR(36),
    sort_order      INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT uq_menus_permission_key UNIQUE (permission_key),
    CONSTRAINT fk_menus_parent FOREIGN KEY (parent_id) REFERENCES menus(id)
);
COMMENT ON TABLE menus IS '菜单';
COMMENT ON COLUMN menus.id IS '菜单ID';
COMMENT ON COLUMN menus.name IS '菜单名称';
COMMENT ON COLUMN menus.permission_key IS '权限标识';
COMMENT ON COLUMN menus.path IS '路由路径';
COMMENT ON COLUMN menus.parent_id IS '父菜单ID';
COMMENT ON COLUMN menus.sort_order IS '排序号';

CREATE TABLE users (
    id                  VARCHAR(36) PRIMARY KEY,
    username            VARCHAR(100) NOT NULL,
    display_name        VARCHAR(100) NOT NULL,
    password_hash       VARCHAR(255) NOT NULL,
    department_id       VARCHAR(36) NOT NULL,
    role_id             VARCHAR(36) NOT NULL,
    status              VARCHAR(20) NOT NULL,
    last_login_at       TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL,
    updated_at          TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_users_username UNIQUE (username),
    CONSTRAINT fk_users_department FOREIGN KEY (department_id) REFERENCES departments(id),
    CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id)
);
COMMENT ON TABLE users IS '用户';
COMMENT ON COLUMN users.id IS '用户ID';
COMMENT ON COLUMN users.username IS '登录账号';
COMMENT ON COLUMN users.display_name IS '显示名称';
COMMENT ON COLUMN users.password_hash IS '密码摘要';
COMMENT ON COLUMN users.department_id IS '部门ID';
COMMENT ON COLUMN users.role_id IS '角色ID';
COMMENT ON COLUMN users.status IS '状态';
COMMENT ON COLUMN users.last_login_at IS '最近登录时间';
COMMENT ON COLUMN users.created_at IS '创建时间';
COMMENT ON COLUMN users.updated_at IS '更新时间';

CREATE TABLE role_menu_bindings (
    role_id         VARCHAR(36) NOT NULL,
    menu_id         VARCHAR(36) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL,
    CONSTRAINT pk_role_menu_bindings PRIMARY KEY (role_id, menu_id),
    CONSTRAINT fk_role_menu_bindings_role FOREIGN KEY (role_id) REFERENCES roles(id),
    CONSTRAINT fk_role_menu_bindings_menu FOREIGN KEY (menu_id) REFERENCES menus(id)
);
COMMENT ON TABLE role_menu_bindings IS '角色菜单授权';
COMMENT ON COLUMN role_menu_bindings.role_id IS '角色ID';
COMMENT ON COLUMN role_menu_bindings.menu_id IS '菜单ID';
COMMENT ON COLUMN role_menu_bindings.created_at IS '创建时间';

CREATE TABLE airports (
    id              VARCHAR(36) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    city            VARCHAR(100) NOT NULL,
    pads            INTEGER NOT NULL DEFAULT 0,
    longitude       NUMERIC(10,6),
    latitude        NUMERIC(10,6),
    status          VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at      TIMESTAMPTZ NOT NULL,
    updated_at      TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_airports_name UNIQUE (name)
);
COMMENT ON TABLE airports IS '机场';
COMMENT ON COLUMN airports.id IS '机场ID';
COMMENT ON COLUMN airports.name IS '机场名称';
COMMENT ON COLUMN airports.city IS '所在城市';
COMMENT ON COLUMN airports.pads IS '机位数';
COMMENT ON COLUMN airports.longitude IS '经度';
COMMENT ON COLUMN airports.latitude IS '纬度';
COMMENT ON COLUMN airports.status IS '状态';
COMMENT ON COLUMN airports.created_at IS '创建时间';
COMMENT ON COLUMN airports.updated_at IS '更新时间';

CREATE TABLE payloads (
    id              VARCHAR(36) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    type            VARCHAR(50) NOT NULL,
    stock           INTEGER NOT NULL DEFAULT 0,
    status          VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at      TIMESTAMPTZ NOT NULL,
    updated_at      TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_payloads_name UNIQUE (name)
);
COMMENT ON TABLE payloads IS '负载';
COMMENT ON COLUMN payloads.id IS '负载ID';
COMMENT ON COLUMN payloads.name IS '负载名称';
COMMENT ON COLUMN payloads.type IS '负载类型';
COMMENT ON COLUMN payloads.stock IS '库存数量';
COMMENT ON COLUMN payloads.status IS '状态';
COMMENT ON COLUMN payloads.created_at IS '创建时间';
COMMENT ON COLUMN payloads.updated_at IS '更新时间';

CREATE TABLE pilots (
    id              VARCHAR(36) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    level           VARCHAR(50) NOT NULL,
    status          VARCHAR(20) NOT NULL,
    phone           VARCHAR(30),
    created_at      TIMESTAMPTZ NOT NULL,
    updated_at      TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_pilots_name UNIQUE (name)
);
COMMENT ON TABLE pilots IS '飞手';
COMMENT ON COLUMN pilots.id IS '飞手ID';
COMMENT ON COLUMN pilots.name IS '姓名';
COMMENT ON COLUMN pilots.level IS '等级';
COMMENT ON COLUMN pilots.status IS '状态';
COMMENT ON COLUMN pilots.phone IS '联系电话';
COMMENT ON COLUMN pilots.created_at IS '创建时间';
COMMENT ON COLUMN pilots.updated_at IS '更新时间';

CREATE TABLE drones (
    id              VARCHAR(36) PRIMARY KEY,
    code            VARCHAR(100) NOT NULL,
    model           VARCHAR(100) NOT NULL,
    airport_id      VARCHAR(36) NOT NULL,
    payload_id      VARCHAR(36),
    status          VARCHAR(20) NOT NULL,
    serial_number   VARCHAR(100),
    created_at      TIMESTAMPTZ NOT NULL,
    updated_at      TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_drones_code UNIQUE (code),
    CONSTRAINT uq_drones_serial_number UNIQUE (serial_number),
    CONSTRAINT fk_drones_airport FOREIGN KEY (airport_id) REFERENCES airports(id),
    CONSTRAINT fk_drones_payload FOREIGN KEY (payload_id) REFERENCES payloads(id)
);
COMMENT ON TABLE drones IS '无人机';
COMMENT ON COLUMN drones.id IS '无人机ID';
COMMENT ON COLUMN drones.code IS '设备编码';
COMMENT ON COLUMN drones.model IS '机型';
COMMENT ON COLUMN drones.airport_id IS '所属机场ID';
COMMENT ON COLUMN drones.payload_id IS '当前负载ID';
COMMENT ON COLUMN drones.status IS '状态';
COMMENT ON COLUMN drones.serial_number IS '序列号';
COMMENT ON COLUMN drones.created_at IS '创建时间';
COMMENT ON COLUMN drones.updated_at IS '更新时间';

CREATE TABLE routes (
    id              VARCHAR(36) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    shape           VARCHAR(20) NOT NULL,
    waypoint_count  INTEGER NOT NULL DEFAULT 0,
    status          VARCHAR(20) NOT NULL DEFAULT 'draft',
    created_at      TIMESTAMPTZ NOT NULL,
    updated_at      TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_routes_name UNIQUE (name)
);
COMMENT ON TABLE routes IS '航线';
COMMENT ON COLUMN routes.id IS '航线ID';
COMMENT ON COLUMN routes.name IS '航线名称';
COMMENT ON COLUMN routes.shape IS '航线形态';
COMMENT ON COLUMN routes.waypoint_count IS '航点数量';
COMMENT ON COLUMN routes.status IS '状态';
COMMENT ON COLUMN routes.created_at IS '创建时间';
COMMENT ON COLUMN routes.updated_at IS '更新时间';

CREATE TABLE route_waypoints (
    id              VARCHAR(36) PRIMARY KEY,
    route_id        VARCHAR(36) NOT NULL,
    seq_no          INTEGER NOT NULL,
    longitude       NUMERIC(10,6) NOT NULL,
    latitude        NUMERIC(10,6) NOT NULL,
    altitude        NUMERIC(8,2) NOT NULL,
    action          VARCHAR(50),
    CONSTRAINT uq_route_waypoints_route_seq UNIQUE (route_id, seq_no),
    CONSTRAINT fk_route_waypoints_route FOREIGN KEY (route_id) REFERENCES routes(id)
);
COMMENT ON TABLE route_waypoints IS '航点';
COMMENT ON COLUMN route_waypoints.id IS '航点ID';
COMMENT ON COLUMN route_waypoints.route_id IS '航线ID';
COMMENT ON COLUMN route_waypoints.seq_no IS '序号';
COMMENT ON COLUMN route_waypoints.longitude IS '经度';
COMMENT ON COLUMN route_waypoints.latitude IS '纬度';
COMMENT ON COLUMN route_waypoints.altitude IS '高度';
COMMENT ON COLUMN route_waypoints.action IS '动作';

CREATE TABLE flight_tasks (
    id                  VARCHAR(36) PRIMARY KEY,
    name                VARCHAR(100) NOT NULL,
    route_id            VARCHAR(36) NOT NULL,
    drone_id            VARCHAR(36) NOT NULL,
    airport_id          VARCHAR(36) NOT NULL,
    pilot_id            VARCHAR(36),
    status              VARCHAR(20) NOT NULL,
    scheduled_at        TIMESTAMPTZ,
    started_at          TIMESTAMPTZ,
    ended_at            TIMESTAMPTZ,
    created_by_user_id  VARCHAR(36) NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL,
    updated_at          TIMESTAMPTZ NOT NULL,
    CONSTRAINT fk_flight_tasks_route FOREIGN KEY (route_id) REFERENCES routes(id),
    CONSTRAINT fk_flight_tasks_drone FOREIGN KEY (drone_id) REFERENCES drones(id),
    CONSTRAINT fk_flight_tasks_airport FOREIGN KEY (airport_id) REFERENCES airports(id),
    CONSTRAINT fk_flight_tasks_pilot FOREIGN KEY (pilot_id) REFERENCES pilots(id),
    CONSTRAINT fk_flight_tasks_created_by_user FOREIGN KEY (created_by_user_id) REFERENCES users(id)
);
COMMENT ON TABLE flight_tasks IS '飞行任务';
COMMENT ON COLUMN flight_tasks.id IS '任务ID';
COMMENT ON COLUMN flight_tasks.name IS '任务名称';
COMMENT ON COLUMN flight_tasks.route_id IS '航线ID';
COMMENT ON COLUMN flight_tasks.drone_id IS '无人机ID';
COMMENT ON COLUMN flight_tasks.airport_id IS '起飞机场ID';
COMMENT ON COLUMN flight_tasks.pilot_id IS '飞手ID';
COMMENT ON COLUMN flight_tasks.status IS '状态';
COMMENT ON COLUMN flight_tasks.scheduled_at IS '计划执行时间';
COMMENT ON COLUMN flight_tasks.started_at IS '实际开始时间';
COMMENT ON COLUMN flight_tasks.ended_at IS '实际结束时间';
COMMENT ON COLUMN flight_tasks.created_by_user_id IS '创建人用户ID';
COMMENT ON COLUMN flight_tasks.created_at IS '创建时间';
COMMENT ON COLUMN flight_tasks.updated_at IS '更新时间';

CREATE TABLE flight_records (
    id                  VARCHAR(36) PRIMARY KEY,
    task_id             VARCHAR(36) NOT NULL,
    drone_id            VARCHAR(36) NOT NULL,
    started_at          TIMESTAMPTZ NOT NULL,
    ended_at            TIMESTAMPTZ,
    result              VARCHAR(50),
    distance_km         NUMERIC(10,2),
    duration_minutes    INTEGER,
    created_at          TIMESTAMPTZ NOT NULL,
    CONSTRAINT fk_flight_records_task FOREIGN KEY (task_id) REFERENCES flight_tasks(id),
    CONSTRAINT fk_flight_records_drone FOREIGN KEY (drone_id) REFERENCES drones(id)
);
COMMENT ON TABLE flight_records IS '飞行记录';
COMMENT ON COLUMN flight_records.id IS '飞行记录ID';
COMMENT ON COLUMN flight_records.task_id IS '任务ID';
COMMENT ON COLUMN flight_records.drone_id IS '无人机ID';
COMMENT ON COLUMN flight_records.started_at IS '开始时间';
COMMENT ON COLUMN flight_records.ended_at IS '结束时间';
COMMENT ON COLUMN flight_records.result IS '执行结果';
COMMENT ON COLUMN flight_records.distance_km IS '飞行距离千米';
COMMENT ON COLUMN flight_records.duration_minutes IS '飞行时长分钟';
COMMENT ON COLUMN flight_records.created_at IS '创建时间';

CREATE TABLE event_levels (
    id                  VARCHAR(36) PRIMARY KEY,
    name                VARCHAR(100) NOT NULL,
    severity            INTEGER NOT NULL,
    timeout_minutes     INTEGER NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL,
    updated_at          TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_event_levels_name UNIQUE (name)
);
COMMENT ON TABLE event_levels IS '事件等级';
COMMENT ON COLUMN event_levels.id IS '事件等级ID';
COMMENT ON COLUMN event_levels.name IS '等级名称';
COMMENT ON COLUMN event_levels.severity IS '严重级别';
COMMENT ON COLUMN event_levels.timeout_minutes IS '响应时限分钟';
COMMENT ON COLUMN event_levels.created_at IS '创建时间';
COMMENT ON COLUMN event_levels.updated_at IS '更新时间';

CREATE TABLE workflow_rules (
    id                  VARCHAR(36) PRIMARY KEY,
    name                VARCHAR(100) NOT NULL,
    target              VARCHAR(100) NOT NULL,
    enabled             BOOLEAN NOT NULL DEFAULT TRUE,
    condition_json      JSONB NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL,
    updated_at          TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_workflow_rules_name UNIQUE (name)
);
COMMENT ON TABLE workflow_rules IS '工单规则';
COMMENT ON COLUMN workflow_rules.id IS '工单规则ID';
COMMENT ON COLUMN workflow_rules.name IS '规则名称';
COMMENT ON COLUMN workflow_rules.target IS '适用目标';
COMMENT ON COLUMN workflow_rules.enabled IS '是否启用';
COMMENT ON COLUMN workflow_rules.condition_json IS '规则条件JSON';
COMMENT ON COLUMN workflow_rules.created_at IS '创建时间';
COMMENT ON COLUMN workflow_rules.updated_at IS '更新时间';

CREATE TABLE workflow_templates (
    id                  VARCHAR(36) PRIMARY KEY,
    name                VARCHAR(100) NOT NULL,
    steps               INTEGER NOT NULL,
    timeout_minutes     INTEGER NOT NULL,
    definition_json     JSONB NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL,
    updated_at          TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_workflow_templates_name UNIQUE (name)
);
COMMENT ON TABLE workflow_templates IS '流程模板';
COMMENT ON COLUMN workflow_templates.id IS '流程模板ID';
COMMENT ON COLUMN workflow_templates.name IS '模板名称';
COMMENT ON COLUMN workflow_templates.steps IS '步骤数';
COMMENT ON COLUMN workflow_templates.timeout_minutes IS '处理时限分钟';
COMMENT ON COLUMN workflow_templates.definition_json IS '流程定义JSON';
COMMENT ON COLUMN workflow_templates.created_at IS '创建时间';
COMMENT ON COLUMN workflow_templates.updated_at IS '更新时间';

CREATE TABLE algorithms (
    id                  VARCHAR(36) PRIMARY KEY,
    name                VARCHAR(100) NOT NULL,
    version             VARCHAR(50) NOT NULL,
    status              VARCHAR(20) NOT NULL,
    provider_key        VARCHAR(100),
    created_at          TIMESTAMPTZ NOT NULL,
    updated_at          TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_algorithms_name UNIQUE (name)
);
COMMENT ON TABLE algorithms IS '算法';
COMMENT ON COLUMN algorithms.id IS '算法ID';
COMMENT ON COLUMN algorithms.name IS '算法名称';
COMMENT ON COLUMN algorithms.version IS '版本号';
COMMENT ON COLUMN algorithms.status IS '状态';
COMMENT ON COLUMN algorithms.provider_key IS 'Provider标识';
COMMENT ON COLUMN algorithms.created_at IS '创建时间';
COMMENT ON COLUMN algorithms.updated_at IS '更新时间';

CREATE TABLE algorithm_runs (
    id                  VARCHAR(36) PRIMARY KEY,
    algorithm_id        VARCHAR(36) NOT NULL,
    task_id             VARCHAR(36),
    drone_id            VARCHAR(36),
    scenario            VARCHAR(100) NOT NULL,
    status              VARCHAR(20) NOT NULL,
    result_summary      TEXT,
    started_at          TIMESTAMPTZ,
    ended_at            TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL,
    updated_at          TIMESTAMPTZ NOT NULL,
    CONSTRAINT fk_algorithm_runs_algorithm FOREIGN KEY (algorithm_id) REFERENCES algorithms(id),
    CONSTRAINT fk_algorithm_runs_task FOREIGN KEY (task_id) REFERENCES flight_tasks(id),
    CONSTRAINT fk_algorithm_runs_drone FOREIGN KEY (drone_id) REFERENCES drones(id)
);
COMMENT ON TABLE algorithm_runs IS '算法运行';
COMMENT ON COLUMN algorithm_runs.id IS '算法运行ID';
COMMENT ON COLUMN algorithm_runs.algorithm_id IS '算法ID';
COMMENT ON COLUMN algorithm_runs.task_id IS '任务ID';
COMMENT ON COLUMN algorithm_runs.drone_id IS '无人机ID';
COMMENT ON COLUMN algorithm_runs.scenario IS '应用场景';
COMMENT ON COLUMN algorithm_runs.status IS '状态';
COMMENT ON COLUMN algorithm_runs.result_summary IS '结果摘要';
COMMENT ON COLUMN algorithm_runs.started_at IS '开始时间';
COMMENT ON COLUMN algorithm_runs.ended_at IS '结束时间';
COMMENT ON COLUMN algorithm_runs.created_at IS '创建时间';
COMMENT ON COLUMN algorithm_runs.updated_at IS '更新时间';

CREATE TABLE alarm_events (
    id                      VARCHAR(36) PRIMARY KEY,
    task_id                 VARCHAR(36),
    drone_id                VARCHAR(36),
    algorithm_run_id        VARCHAR(36),
    event_level_id          VARCHAR(36) NOT NULL,
    workflow_rule_id        VARCHAR(36),
    title                   VARCHAR(200) NOT NULL,
    status                  VARCHAR(20) NOT NULL,
    verified_by_user_id     VARCHAR(36),
    verified_at             TIMESTAMPTZ,
    raised_at               TIMESTAMPTZ NOT NULL,
    closed_at               TIMESTAMPTZ,
    payload_json            JSONB,
    created_at              TIMESTAMPTZ NOT NULL,
    updated_at              TIMESTAMPTZ NOT NULL,
    CONSTRAINT fk_alarm_events_task FOREIGN KEY (task_id) REFERENCES flight_tasks(id),
    CONSTRAINT fk_alarm_events_drone FOREIGN KEY (drone_id) REFERENCES drones(id),
    CONSTRAINT fk_alarm_events_algorithm_run FOREIGN KEY (algorithm_run_id) REFERENCES algorithm_runs(id),
    CONSTRAINT fk_alarm_events_event_level FOREIGN KEY (event_level_id) REFERENCES event_levels(id),
    CONSTRAINT fk_alarm_events_workflow_rule FOREIGN KEY (workflow_rule_id) REFERENCES workflow_rules(id),
    CONSTRAINT fk_alarm_events_verified_by_user FOREIGN KEY (verified_by_user_id) REFERENCES users(id)
);
COMMENT ON TABLE alarm_events IS '告警事件';
COMMENT ON COLUMN alarm_events.id IS '告警ID';
COMMENT ON COLUMN alarm_events.task_id IS '任务ID';
COMMENT ON COLUMN alarm_events.drone_id IS '无人机ID';
COMMENT ON COLUMN alarm_events.algorithm_run_id IS '算法运行ID';
COMMENT ON COLUMN alarm_events.event_level_id IS '事件等级ID';
COMMENT ON COLUMN alarm_events.workflow_rule_id IS '工单规则ID';
COMMENT ON COLUMN alarm_events.title IS '告警标题';
COMMENT ON COLUMN alarm_events.status IS '状态';
COMMENT ON COLUMN alarm_events.verified_by_user_id IS '核实人用户ID';
COMMENT ON COLUMN alarm_events.verified_at IS '核实时间';
COMMENT ON COLUMN alarm_events.raised_at IS '触发时间';
COMMENT ON COLUMN alarm_events.closed_at IS '关闭时间';
COMMENT ON COLUMN alarm_events.payload_json IS '原始载荷JSON';
COMMENT ON COLUMN alarm_events.created_at IS '创建时间';
COMMENT ON COLUMN alarm_events.updated_at IS '更新时间';

CREATE TABLE work_orders (
    id                  VARCHAR(36) PRIMARY KEY,
    alarm_id            VARCHAR(36) NOT NULL,
    task_id             VARCHAR(36),
    template_id         VARCHAR(36),
    assignee_user_id    VARCHAR(36),
    status              VARCHAR(20) NOT NULL,
    sla_due_at          TIMESTAMPTZ,
    completed_at        TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL,
    updated_at          TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_work_orders_alarm_id UNIQUE (alarm_id),
    CONSTRAINT fk_work_orders_alarm FOREIGN KEY (alarm_id) REFERENCES alarm_events(id),
    CONSTRAINT fk_work_orders_task FOREIGN KEY (task_id) REFERENCES flight_tasks(id),
    CONSTRAINT fk_work_orders_template FOREIGN KEY (template_id) REFERENCES workflow_templates(id),
    CONSTRAINT fk_work_orders_assignee_user FOREIGN KEY (assignee_user_id) REFERENCES users(id)
);
COMMENT ON TABLE work_orders IS '工单';
COMMENT ON COLUMN work_orders.id IS '工单ID';
COMMENT ON COLUMN work_orders.alarm_id IS '来源告警ID';
COMMENT ON COLUMN work_orders.task_id IS '任务ID';
COMMENT ON COLUMN work_orders.template_id IS '流程模板ID';
COMMENT ON COLUMN work_orders.assignee_user_id IS '办理人用户ID';
COMMENT ON COLUMN work_orders.status IS '状态';
COMMENT ON COLUMN work_orders.sla_due_at IS 'SLA到期时间';
COMMENT ON COLUMN work_orders.completed_at IS '办结时间';
COMMENT ON COLUMN work_orders.created_at IS '创建时间';
COMMENT ON COLUMN work_orders.updated_at IS '更新时间';

CREATE TABLE media_assets (
    id                  VARCHAR(36) PRIMARY KEY,
    drone_id            VARCHAR(36) NOT NULL,
    task_id             VARCHAR(36),
    alarm_id            VARCHAR(36),
    algorithm_run_id    VARCHAR(36),
    type                VARCHAR(20) NOT NULL,
    bucket              VARCHAR(100) NOT NULL,
    object_key          VARCHAR(255) NOT NULL,
    url                 TEXT NOT NULL,
    captured_at         TIMESTAMPTZ NOT NULL,
    status              VARCHAR(20) NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_media_assets_object_key UNIQUE (object_key),
    CONSTRAINT fk_media_assets_drone FOREIGN KEY (drone_id) REFERENCES drones(id),
    CONSTRAINT fk_media_assets_task FOREIGN KEY (task_id) REFERENCES flight_tasks(id),
    CONSTRAINT fk_media_assets_alarm FOREIGN KEY (alarm_id) REFERENCES alarm_events(id),
    CONSTRAINT fk_media_assets_algorithm_run FOREIGN KEY (algorithm_run_id) REFERENCES algorithm_runs(id)
);
COMMENT ON TABLE media_assets IS '媒体资产';
COMMENT ON COLUMN media_assets.id IS '媒体资产ID';
COMMENT ON COLUMN media_assets.drone_id IS '无人机ID';
COMMENT ON COLUMN media_assets.task_id IS '任务ID';
COMMENT ON COLUMN media_assets.alarm_id IS '告警ID';
COMMENT ON COLUMN media_assets.algorithm_run_id IS '算法运行ID';
COMMENT ON COLUMN media_assets.type IS '媒体类型';
COMMENT ON COLUMN media_assets.bucket IS '存储桶';
COMMENT ON COLUMN media_assets.object_key IS '对象键';
COMMENT ON COLUMN media_assets.url IS '访问地址';
COMMENT ON COLUMN media_assets.captured_at IS '采集时间';
COMMENT ON COLUMN media_assets.status IS '状态';
COMMENT ON COLUMN media_assets.created_at IS '创建时间';

CREATE TABLE drone_live_states (
    drone_id            VARCHAR(36) PRIMARY KEY,
    task_id             VARCHAR(36),
    online              BOOLEAN NOT NULL,
    battery             INTEGER NOT NULL,
    speed               NUMERIC(8,2) NOT NULL,
    heading             NUMERIC(8,2) NOT NULL,
    signal              INTEGER NOT NULL,
    longitude           NUMERIC(10,6) NOT NULL,
    latitude            NUMERIC(10,6) NOT NULL,
    altitude            NUMERIC(8,2) NOT NULL,
    reported_at         TIMESTAMPTZ NOT NULL,
    updated_at          TIMESTAMPTZ NOT NULL,
    CONSTRAINT fk_drone_live_states_drone FOREIGN KEY (drone_id) REFERENCES drones(id),
    CONSTRAINT fk_drone_live_states_task FOREIGN KEY (task_id) REFERENCES flight_tasks(id)
);
COMMENT ON TABLE drone_live_states IS '无人机实时状态';
COMMENT ON COLUMN drone_live_states.drone_id IS '无人机ID';
COMMENT ON COLUMN drone_live_states.task_id IS '当前任务ID';
COMMENT ON COLUMN drone_live_states.online IS '是否在线';
COMMENT ON COLUMN drone_live_states.battery IS '电量';
COMMENT ON COLUMN drone_live_states.speed IS '速度';
COMMENT ON COLUMN drone_live_states.heading IS '朝向';
COMMENT ON COLUMN drone_live_states.signal IS '信号强度';
COMMENT ON COLUMN drone_live_states.longitude IS '经度';
COMMENT ON COLUMN drone_live_states.latitude IS '纬度';
COMMENT ON COLUMN drone_live_states.altitude IS '高度';
COMMENT ON COLUMN drone_live_states.reported_at IS '上报时间';
COMMENT ON COLUMN drone_live_states.updated_at IS '更新时间';

CREATE TABLE telemetry_track_points (
    id                  BIGSERIAL PRIMARY KEY,
    drone_id            VARCHAR(36) NOT NULL,
    task_id             VARCHAR(36),
    reported_at         TIMESTAMPTZ NOT NULL,
    battery             INTEGER NOT NULL,
    speed               NUMERIC(8,2) NOT NULL,
    heading             NUMERIC(8,2) NOT NULL,
    signal              INTEGER NOT NULL,
    longitude           NUMERIC(10,6) NOT NULL,
    latitude            NUMERIC(10,6) NOT NULL,
    altitude            NUMERIC(8,2) NOT NULL,
    CONSTRAINT fk_telemetry_track_points_drone FOREIGN KEY (drone_id) REFERENCES drones(id),
    CONSTRAINT fk_telemetry_track_points_task FOREIGN KEY (task_id) REFERENCES flight_tasks(id)
);
COMMENT ON TABLE telemetry_track_points IS '遥测轨迹点';
COMMENT ON COLUMN telemetry_track_points.id IS '轨迹点ID';
COMMENT ON COLUMN telemetry_track_points.drone_id IS '无人机ID';
COMMENT ON COLUMN telemetry_track_points.task_id IS '任务ID';
COMMENT ON COLUMN telemetry_track_points.reported_at IS '上报时间';
COMMENT ON COLUMN telemetry_track_points.battery IS '电量';
COMMENT ON COLUMN telemetry_track_points.speed IS '速度';
COMMENT ON COLUMN telemetry_track_points.heading IS '朝向';
COMMENT ON COLUMN telemetry_track_points.signal IS '信号强度';
COMMENT ON COLUMN telemetry_track_points.longitude IS '经度';
COMMENT ON COLUMN telemetry_track_points.latitude IS '纬度';
COMMENT ON COLUMN telemetry_track_points.altitude IS '高度';

CREATE TABLE event_replay_records (
    id                  VARCHAR(36) PRIMARY KEY,
    topic               VARCHAR(100) NOT NULL,
    type                VARCHAR(100) NOT NULL,
    source              VARCHAR(100) NOT NULL,
    entity_id           VARCHAR(36),
    timestamp           TIMESTAMPTZ NOT NULL,
    payload_json        JSONB NOT NULL
);
COMMENT ON TABLE event_replay_records IS '事件回放记录';
COMMENT ON COLUMN event_replay_records.id IS '事件ID';
COMMENT ON COLUMN event_replay_records.topic IS '主题';
COMMENT ON COLUMN event_replay_records.type IS '类型';
COMMENT ON COLUMN event_replay_records.source IS '来源服务';
COMMENT ON COLUMN event_replay_records.entity_id IS '关联实体ID';
COMMENT ON COLUMN event_replay_records.timestamp IS '事件时间';
COMMENT ON COLUMN event_replay_records.payload_json IS '事件载荷JSON';

CREATE TABLE audit_logs (
    id                  VARCHAR(36) PRIMARY KEY,
    operator_user_id    VARCHAR(36),
    action              VARCHAR(200) NOT NULL,
    target_type         VARCHAR(100) NOT NULL,
    target_id           VARCHAR(36),
    content_json        JSONB,
    created_at          TIMESTAMPTZ NOT NULL,
    CONSTRAINT fk_audit_logs_operator_user FOREIGN KEY (operator_user_id) REFERENCES users(id)
);
COMMENT ON TABLE audit_logs IS '审计日志';
COMMENT ON COLUMN audit_logs.id IS '审计日志ID';
COMMENT ON COLUMN audit_logs.operator_user_id IS '操作人用户ID';
COMMENT ON COLUMN audit_logs.action IS '动作';
COMMENT ON COLUMN audit_logs.target_type IS '目标类型';
COMMENT ON COLUMN audit_logs.target_id IS '目标实体ID';
COMMENT ON COLUMN audit_logs.content_json IS '内容JSON';
COMMENT ON COLUMN audit_logs.created_at IS '创建时间';

-- TimescaleDB recommendation:
-- SELECT create_hypertable('telemetry_track_points', 'reported_at');
