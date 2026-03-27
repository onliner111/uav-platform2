CREATE TABLE IF NOT EXISTS routes (
    id              VARCHAR(64) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL UNIQUE,
    shape           VARCHAR(20) NOT NULL,
    waypoint_count  INTEGER NOT NULL DEFAULT 0,
    status          VARCHAR(20) NOT NULL DEFAULT 'draft',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS flight_tasks (
    id              VARCHAR(64) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    route_id        VARCHAR(64) NOT NULL,
    status          VARCHAR(20) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_flight_tasks_route FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS flight_records (
    id                  VARCHAR(64) PRIMARY KEY,
    task_id             VARCHAR(64) NOT NULL,
    drone_id            VARCHAR(64),
    started_at          TIMESTAMPTZ NOT NULL,
    ended_at            TIMESTAMPTZ,
    result              VARCHAR(50),
    distance_km         NUMERIC(10,2),
    duration_minutes    INTEGER,
    alert_count         INTEGER NOT NULL DEFAULT 0,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_flight_records_task FOREIGN KEY (task_id) REFERENCES flight_tasks(id) ON DELETE CASCADE,
    CONSTRAINT fk_flight_records_drone FOREIGN KEY (drone_id) REFERENCES drones(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_routes_status ON routes(status);
CREATE INDEX IF NOT EXISTS idx_flight_tasks_route_id ON flight_tasks(route_id);
CREATE INDEX IF NOT EXISTS idx_flight_tasks_status ON flight_tasks(status);
CREATE INDEX IF NOT EXISTS idx_flight_records_task_id ON flight_records(task_id);
CREATE INDEX IF NOT EXISTS idx_flight_records_drone_id ON flight_records(drone_id);
CREATE INDEX IF NOT EXISTS idx_flight_records_started_at ON flight_records(started_at DESC);

INSERT INTO routes (id, name, shape, waypoint_count, status, created_at, updated_at)
VALUES
    ('route-01', '黄浦江-01', '点状', 12, 'active', NOW(), NOW()),
    ('route-02', '临港园区-A', '面状', 18, 'active', NOW(), NOW()),
    ('route-03', '浦东机场-B', '环状', 9, 'active', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO flight_tasks (id, name, route_id, status, created_at, updated_at)
VALUES
    ('task-01', '滨江巡检', 'route-01', 'pending', NOW(), NOW()),
    ('task-02', '园区安防', 'route-02', 'running', NOW(), NOW()),
    ('task-03', '应急广播', 'route-03', 'completed', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO flight_records (id, task_id, drone_id, started_at, ended_at, result, distance_km, duration_minutes, alert_count, created_at)
VALUES
    ('record-01', 'task-01', 'drone-01', NOW() - INTERVAL '18 minutes', NOW(), 'completed', 5.20, 18, 1, NOW()),
    ('record-02', 'task-02', 'drone-02', NOW() - INTERVAL '26 minutes', NOW(), 'completed', 8.40, 26, 0, NOW()),
    ('record-03', 'task-03', 'drone-03', NOW() - INTERVAL '13 minutes', NOW(), 'completed', 3.10, 13, 2, NOW())
ON CONFLICT (id) DO NOTHING;
