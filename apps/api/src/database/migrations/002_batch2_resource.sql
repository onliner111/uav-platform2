CREATE TABLE IF NOT EXISTS airports (
    id              VARCHAR(36) PRIMARY KEY,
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
    id              VARCHAR(36) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL UNIQUE,
    type            VARCHAR(50) NOT NULL,
    stock           INTEGER NOT NULL DEFAULT 0,
    status          VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pilots (
    id              VARCHAR(36) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL UNIQUE,
    level           VARCHAR(50) NOT NULL,
    status          VARCHAR(20) NOT NULL,
    phone           VARCHAR(30),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS drones (
    id              VARCHAR(36) PRIMARY KEY,
    code            VARCHAR(100) NOT NULL UNIQUE,
    model           VARCHAR(100) NOT NULL,
    airport_id      VARCHAR(36) NOT NULL,
    payload_id      VARCHAR(36),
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
