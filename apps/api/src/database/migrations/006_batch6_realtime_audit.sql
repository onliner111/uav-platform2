CREATE TABLE IF NOT EXISTS drone_live_states (
    drone_id         VARCHAR(64) PRIMARY KEY,
    drone_code       VARCHAR(100) NOT NULL,
    task_id          VARCHAR(64),
    online           BOOLEAN NOT NULL,
    battery          INTEGER NOT NULL,
    speed            NUMERIC(8,2) NOT NULL,
    heading          NUMERIC(8,2) NOT NULL,
    signal           INTEGER NOT NULL,
    longitude        NUMERIC(10,6) NOT NULL,
    latitude         NUMERIC(10,6) NOT NULL,
    altitude         NUMERIC(8,2) NOT NULL,
    reported_at      TIMESTAMPTZ NOT NULL,
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_drone_live_states_drone FOREIGN KEY (drone_id) REFERENCES drones(id) ON DELETE CASCADE,
    CONSTRAINT fk_drone_live_states_task FOREIGN KEY (task_id) REFERENCES flight_tasks(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS telemetry_track_points (
    id               VARCHAR(64) NOT NULL,
    drone_id         VARCHAR(64) NOT NULL,
    task_id          VARCHAR(64),
    reported_at      TIMESTAMPTZ NOT NULL,
    battery          INTEGER NOT NULL,
    speed            NUMERIC(8,2) NOT NULL,
    heading          NUMERIC(8,2) NOT NULL,
    signal           INTEGER NOT NULL,
    longitude        NUMERIC(10,6) NOT NULL,
    latitude         NUMERIC(10,6) NOT NULL,
    altitude         NUMERIC(8,2) NOT NULL,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT telemetry_track_points_pkey PRIMARY KEY (reported_at, id),
    CONSTRAINT fk_telemetry_track_points_drone FOREIGN KEY (drone_id) REFERENCES drones(id) ON DELETE CASCADE,
    CONSTRAINT fk_telemetry_track_points_task FOREIGN KEY (task_id) REFERENCES flight_tasks(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS event_replay_records (
    id               VARCHAR(64) PRIMARY KEY,
    topic            VARCHAR(100) NOT NULL,
    type             VARCHAR(100) NOT NULL,
    source           VARCHAR(100) NOT NULL,
    entity_id        VARCHAR(64),
    timestamp        TIMESTAMPTZ NOT NULL,
    payload_json     JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id               VARCHAR(64) PRIMARY KEY,
    log_type         VARCHAR(20) NOT NULL,
    operator         VARCHAR(100) NOT NULL,
    action           VARCHAR(200) NOT NULL,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_drone_live_states_online ON drone_live_states(online);
CREATE INDEX IF NOT EXISTS idx_drone_live_states_reported_at ON drone_live_states(reported_at DESC);
CREATE INDEX IF NOT EXISTS idx_telemetry_track_points_drone_id_reported_at ON telemetry_track_points(drone_id, reported_at DESC);
CREATE INDEX IF NOT EXISTS idx_telemetry_track_points_task_id_reported_at ON telemetry_track_points(task_id, reported_at DESC);
CREATE INDEX IF NOT EXISTS idx_event_replay_records_topic_timestamp ON event_replay_records(topic, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_event_replay_records_entity_id_timestamp ON event_replay_records(entity_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_type_created_at ON audit_logs(log_type, created_at DESC);

INSERT INTO drone_live_states (
    drone_id,
    drone_code,
    task_id,
    online,
    battery,
    speed,
    heading,
    signal,
    longitude,
    latitude,
    altitude,
    reported_at,
    updated_at
)
VALUES
    ('drone-01', 'UAV-1001', 'task-02', TRUE, 78, 12.6, 92, 96, 121.473700, 31.230400, 128, NOW() - INTERVAL '15 minutes', NOW()),
    ('drone-03', 'UAV-1003', NULL, TRUE, 64, 0, 0, 90, 121.804000, 31.144300, 12, NOW() - INTERVAL '18 minutes', NOW())
ON CONFLICT (drone_id) DO NOTHING;

INSERT INTO telemetry_track_points (
    id,
    drone_id,
    task_id,
    reported_at,
    battery,
    speed,
    heading,
    signal,
    longitude,
    latitude,
    altitude,
    created_at
)
VALUES
    ('track-01', 'drone-01', 'task-02', NOW() - INTERVAL '20 minutes', 81, 11.8, 87, 97, 121.468100, 31.228800, 126, NOW()),
    ('track-02', 'drone-01', 'task-02', NOW() - INTERVAL '15 minutes', 78, 12.6, 92, 96, 121.473700, 31.230400, 128, NOW())
ON CONFLICT (reported_at, id) DO NOTHING;

INSERT INTO audit_logs (id, log_type, operator, action, created_at)
VALUES
    ('login-1', 'login', '调度管理员', '登录成功', NOW() - INTERVAL '2 hours'),
    ('login-2', 'login', '李沐', '登录成功', NOW() - INTERVAL '3 hours'),
    ('op-1', 'operation', '调度管理员', '更新菜单权限', NOW() - INTERVAL '100 minutes'),
    ('op-2', 'operation', '张静', '查看审计日志', NOW() - INTERVAL '140 minutes')
ON CONFLICT (id) DO NOTHING;
