CREATE TABLE IF NOT EXISTS airports (
    id              VARCHAR(64) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL UNIQUE,
    city            VARCHAR(100) NOT NULL,
    pads            INTEGER NOT NULL DEFAULT 0,
    longitude       NUMERIC(10,6),
    latitude        NUMERIC(10,6),
    status          VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payloads (
    id              VARCHAR(64) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL UNIQUE,
    type            VARCHAR(50) NOT NULL,
    stock           INTEGER NOT NULL DEFAULT 0,
    status          VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pilots (
    id              VARCHAR(64) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL UNIQUE,
    level           VARCHAR(50) NOT NULL,
    status          VARCHAR(20) NOT NULL,
    phone           VARCHAR(30),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS drones (
    id              VARCHAR(64) PRIMARY KEY,
    code            VARCHAR(100) NOT NULL UNIQUE,
    model           VARCHAR(100) NOT NULL,
    airport_id      VARCHAR(64) NOT NULL,
    payload_id      VARCHAR(64),
    status          VARCHAR(20) NOT NULL,
    serial_number   VARCHAR(100) UNIQUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_drones_airport FOREIGN KEY (airport_id) REFERENCES airports(id) ON DELETE RESTRICT,
    CONSTRAINT fk_drones_payload FOREIGN KEY (payload_id) REFERENCES payloads(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_airports_status ON airports(status);
CREATE INDEX IF NOT EXISTS idx_payloads_status ON payloads(status);
CREATE INDEX IF NOT EXISTS idx_pilots_status ON pilots(status);
CREATE INDEX IF NOT EXISTS idx_drones_airport_id ON drones(airport_id);
CREATE INDEX IF NOT EXISTS idx_drones_payload_id ON drones(payload_id);
CREATE INDEX IF NOT EXISTS idx_drones_status ON drones(status);

INSERT INTO airports (id, name, city, pads, longitude, latitude, status, created_at, updated_at)
VALUES
    ('airport-01', '虹桥机场', '上海', 3, NULL, NULL, 'active', NOW(), NOW()),
    ('airport-02', '浦东机场', '上海', 4, NULL, NULL, 'active', NOW(), NOW()),
    ('airport-03', '临港机库', '上海', 2, NULL, NULL, 'active', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO payloads (id, name, type, stock, status, created_at, updated_at)
VALUES
    ('payload-01', '可见光云台', 'optical', 6, 'active', NOW(), NOW()),
    ('payload-02', '红外热成像', 'thermal', 4, 'active', NOW(), NOW()),
    ('payload-03', '喊话器', 'speaker', 7, 'active', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO pilots (id, name, level, status, phone, created_at, updated_at)
VALUES
    ('pilot-01', '李沐', 'A', 'on-duty', NULL, NOW(), NOW()),
    ('pilot-02', '周谦', 'B', 'training', NULL, NOW(), NOW()),
    ('pilot-03', '赵晨', 'A', 'on-duty', NULL, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO drones (id, code, model, airport_id, payload_id, status, serial_number, created_at, updated_at)
VALUES
    ('drone-01', 'UAV-1001', 'Matrice 350', 'airport-01', NULL, 'online', NULL, NOW(), NOW()),
    ('drone-02', 'UAV-1002', 'Mavic 3E', 'airport-03', NULL, 'maintenance', NULL, NOW(), NOW()),
    ('drone-03', 'UAV-1003', 'Matrice 300', 'airport-02', NULL, 'online', NULL, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;
