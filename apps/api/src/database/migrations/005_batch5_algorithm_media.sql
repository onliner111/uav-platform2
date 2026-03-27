CREATE TABLE IF NOT EXISTS algorithms (
    id              VARCHAR(64) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL UNIQUE,
    version         VARCHAR(50) NOT NULL,
    status          VARCHAR(20) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS algorithm_runs (
    id                  VARCHAR(64) PRIMARY KEY,
    scenario            VARCHAR(100) NOT NULL,
    algorithm_id        VARCHAR(64) NOT NULL,
    status              VARCHAR(20) NOT NULL,
    result_summary      TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_algorithm_runs_algorithm FOREIGN KEY (algorithm_id) REFERENCES algorithms(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS media_assets (
    id              VARCHAR(64) PRIMARY KEY,
    drone_id        VARCHAR(64) NOT NULL,
    task_id         VARCHAR(64),
    alarm_id        VARCHAR(64),
    type            VARCHAR(20) NOT NULL,
    bucket          VARCHAR(100) NOT NULL,
    object_key      VARCHAR(255) NOT NULL UNIQUE,
    url             TEXT NOT NULL,
    captured_at     TIMESTAMPTZ NOT NULL,
    status          VARCHAR(20) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_media_assets_drone FOREIGN KEY (drone_id) REFERENCES drones(id) ON DELETE RESTRICT,
    CONSTRAINT fk_media_assets_task FOREIGN KEY (task_id) REFERENCES flight_tasks(id) ON DELETE SET NULL,
    CONSTRAINT fk_media_assets_alarm FOREIGN KEY (alarm_id) REFERENCES alarm_events(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_algorithms_status ON algorithms(status);
CREATE INDEX IF NOT EXISTS idx_algorithm_runs_status ON algorithm_runs(status);
CREATE INDEX IF NOT EXISTS idx_algorithm_runs_algorithm_id ON algorithm_runs(algorithm_id);
CREATE INDEX IF NOT EXISTS idx_media_assets_drone_id ON media_assets(drone_id);
CREATE INDEX IF NOT EXISTS idx_media_assets_task_id ON media_assets(task_id);
CREATE INDEX IF NOT EXISTS idx_media_assets_alarm_id ON media_assets(alarm_id);
CREATE INDEX IF NOT EXISTS idx_media_assets_captured_at ON media_assets(captured_at DESC);

INSERT INTO algorithms (id, name, version, status, created_at, updated_at)
VALUES
    ('algo-01', '目标检测', 'v2.3', '已发布', NOW(), NOW()),
    ('algo-02', '越界识别', 'v1.8', '测试中', NOW(), NOW()),
    ('algo-03', '烟火识别', 'v3.1', '已发布', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO algorithm_runs (id, scenario, algorithm_id, status, result_summary, created_at, updated_at)
VALUES
    ('run-01', '园区安防', 'algo-01', '运行中', NULL, NOW(), NOW()),
    ('run-02', '水域巡检', 'algo-02', '已完成', '告警样本已归档', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO media_assets (id, drone_id, task_id, alarm_id, type, bucket, object_key, url, captured_at, status, created_at)
VALUES
    (
        'asset-01',
        'drone-01',
        'task-02',
        'alarm-02',
        'image',
        'uav-media',
        '2026/03/23/drone-01/fire-alert-01.jpg',
        'minio://uav-media/2026/03/23/drone-01/fire-alert-01.jpg',
        NOW() - INTERVAL '15 minutes',
        'indexed',
        NOW()
    )
ON CONFLICT (id) DO NOTHING;
