-- UAV Platform logical database draft for PowerDesigner reverse engineering
-- Target DBMS: PostgreSQL
-- Usage: PowerDesigner -> File -> Reverse Engineer -> Database -> DBMS = PostgreSQL -> select this script

CREATE TABLE departments (
    id              VARCHAR(36) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    manager_name    VARCHAR(50),
    status          VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at      TIMESTAMPTZ NOT NULL,
    updated_at      TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_departments_name UNIQUE (name)
);

CREATE INDEX idx_departments_status ON departments(status);

CREATE TABLE roles (
    id              VARCHAR(36) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    scope           VARCHAR(50) NOT NULL,
    description     TEXT,
    created_at      TIMESTAMPTZ NOT NULL,
    updated_at      TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_roles_name UNIQUE (name)
);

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

CREATE INDEX idx_menus_parent_id ON menus(parent_id);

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

CREATE INDEX idx_users_department_id ON users(department_id);
CREATE INDEX idx_users_role_id ON users(role_id);
CREATE INDEX idx_users_status ON users(status);

CREATE TABLE role_menu_bindings (
    role_id         VARCHAR(36) NOT NULL,
    menu_id         VARCHAR(36) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL,
    CONSTRAINT pk_role_menu_bindings PRIMARY KEY (role_id, menu_id),
    CONSTRAINT fk_role_menu_bindings_role FOREIGN KEY (role_id) REFERENCES roles(id),
    CONSTRAINT fk_role_menu_bindings_menu FOREIGN KEY (menu_id) REFERENCES menus(id)
);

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

CREATE INDEX idx_airports_status ON airports(status);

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

CREATE INDEX idx_payloads_status ON payloads(status);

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

CREATE INDEX idx_pilots_status ON pilots(status);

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

CREATE INDEX idx_drones_airport_id ON drones(airport_id);
CREATE INDEX idx_drones_payload_id ON drones(payload_id);
CREATE INDEX idx_drones_status ON drones(status);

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

CREATE INDEX idx_routes_status ON routes(status);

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

CREATE INDEX idx_route_waypoints_route_id ON route_waypoints(route_id);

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

CREATE INDEX idx_flight_tasks_route_id ON flight_tasks(route_id);
CREATE INDEX idx_flight_tasks_drone_id ON flight_tasks(drone_id);
CREATE INDEX idx_flight_tasks_airport_id ON flight_tasks(airport_id);
CREATE INDEX idx_flight_tasks_pilot_id ON flight_tasks(pilot_id);
CREATE INDEX idx_flight_tasks_status ON flight_tasks(status);
CREATE INDEX idx_flight_tasks_scheduled_at ON flight_tasks(scheduled_at);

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

CREATE INDEX idx_flight_records_task_id ON flight_records(task_id);
CREATE INDEX idx_flight_records_drone_id ON flight_records(drone_id);
CREATE INDEX idx_flight_records_started_at ON flight_records(started_at);

CREATE TABLE event_levels (
    id                  VARCHAR(36) PRIMARY KEY,
    name                VARCHAR(100) NOT NULL,
    severity            INTEGER NOT NULL,
    timeout_minutes     INTEGER NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL,
    updated_at          TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_event_levels_name UNIQUE (name)
);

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

CREATE INDEX idx_workflow_rules_target ON workflow_rules(target);
CREATE INDEX idx_workflow_rules_enabled ON workflow_rules(enabled);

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

CREATE INDEX idx_algorithms_status ON algorithms(status);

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

CREATE INDEX idx_algorithm_runs_algorithm_id ON algorithm_runs(algorithm_id);
CREATE INDEX idx_algorithm_runs_task_id ON algorithm_runs(task_id);
CREATE INDEX idx_algorithm_runs_drone_id ON algorithm_runs(drone_id);
CREATE INDEX idx_algorithm_runs_status ON algorithm_runs(status);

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

CREATE INDEX idx_alarm_events_task_id ON alarm_events(task_id);
CREATE INDEX idx_alarm_events_drone_id ON alarm_events(drone_id);
CREATE INDEX idx_alarm_events_status ON alarm_events(status);
CREATE INDEX idx_alarm_events_raised_at ON alarm_events(raised_at);
CREATE INDEX idx_alarm_events_event_level_id ON alarm_events(event_level_id);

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

CREATE INDEX idx_work_orders_task_id ON work_orders(task_id);
CREATE INDEX idx_work_orders_assignee_user_id ON work_orders(assignee_user_id);
CREATE INDEX idx_work_orders_status ON work_orders(status);
CREATE INDEX idx_work_orders_sla_due_at ON work_orders(sla_due_at);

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

CREATE INDEX idx_media_assets_drone_id ON media_assets(drone_id);
CREATE INDEX idx_media_assets_task_id ON media_assets(task_id);
CREATE INDEX idx_media_assets_alarm_id ON media_assets(alarm_id);
CREATE INDEX idx_media_assets_captured_at ON media_assets(captured_at);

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

CREATE INDEX idx_drone_live_states_task_id ON drone_live_states(task_id);
CREATE INDEX idx_drone_live_states_online ON drone_live_states(online);
CREATE INDEX idx_drone_live_states_reported_at ON drone_live_states(reported_at);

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

CREATE INDEX idx_telemetry_track_points_drone_reported_at ON telemetry_track_points(drone_id, reported_at DESC);
CREATE INDEX idx_telemetry_track_points_task_reported_at ON telemetry_track_points(task_id, reported_at DESC);

CREATE TABLE event_replay_records (
    id                  VARCHAR(36) PRIMARY KEY,
    topic               VARCHAR(100) NOT NULL,
    type                VARCHAR(100) NOT NULL,
    source              VARCHAR(100) NOT NULL,
    entity_id           VARCHAR(36),
    timestamp           TIMESTAMPTZ NOT NULL,
    payload_json        JSONB NOT NULL
);

CREATE INDEX idx_event_replay_records_topic_timestamp ON event_replay_records(topic, timestamp DESC);
CREATE INDEX idx_event_replay_records_entity_id_timestamp ON event_replay_records(entity_id, timestamp DESC);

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

CREATE INDEX idx_audit_logs_operator_user_id ON audit_logs(operator_user_id);
CREATE INDEX idx_audit_logs_target_type_target_id ON audit_logs(target_type, target_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- TimescaleDB recommendation (execute later in actual database, not required for PowerDesigner import):
-- SELECT create_hypertable('telemetry_track_points', 'reported_at');
