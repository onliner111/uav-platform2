CREATE TABLE IF NOT EXISTS departments (
    id              VARCHAR(64) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL UNIQUE,
    manager_name    VARCHAR(50),
    status          VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS roles (
    id              VARCHAR(64) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL UNIQUE,
    scope           VARCHAR(50) NOT NULL,
    permissions     INTEGER NOT NULL DEFAULT 0,
    description     TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS menus (
    id              VARCHAR(64) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    permission_key  VARCHAR(100) NOT NULL UNIQUE,
    path            VARCHAR(255),
    parent_id       VARCHAR(64),
    sort_order      INTEGER NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_menus_parent FOREIGN KEY (parent_id) REFERENCES menus(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS users (
    id                  VARCHAR(64) PRIMARY KEY,
    username            VARCHAR(100) NOT NULL UNIQUE,
    display_name        VARCHAR(100) NOT NULL,
    password_hash       VARCHAR(255) NOT NULL,
    department_id       VARCHAR(64) NOT NULL,
    role_id             VARCHAR(64) NOT NULL,
    status              VARCHAR(20) NOT NULL,
    last_login_at       TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_users_department FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE RESTRICT,
    CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS role_menu_bindings (
    role_id         VARCHAR(64) NOT NULL,
    menu_id         VARCHAR(64) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_role_menu_bindings PRIMARY KEY (role_id, menu_id),
    CONSTRAINT fk_role_menu_bindings_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    CONSTRAINT fk_role_menu_bindings_menu FOREIGN KEY (menu_id) REFERENCES menus(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_departments_status ON departments(status);
CREATE INDEX IF NOT EXISTS idx_users_department_id ON users(department_id);
CREATE INDEX IF NOT EXISTS idx_users_role_id ON users(role_id);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
CREATE INDEX IF NOT EXISTS idx_menus_parent_id ON menus(parent_id);

INSERT INTO departments (id, name, manager_name, status, created_at, updated_at)
VALUES
    ('dept-ops', '运控中心', '陈晓峰', 'active', NOW(), NOW()),
    ('dept-safety', '安全监察', '刘敏', 'active', NOW(), NOW()),
    ('dept-it', '平台运维', '王磊', 'active', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO roles (id, name, scope, permissions, description, created_at, updated_at)
VALUES
    ('role-admin', '系统管理员', '全局', 42, '系统默认管理员角色', NOW(), NOW()),
    ('role-ops', '运控主管', '运控中心', 28, '系统默认运控角色', NOW(), NOW()),
    ('role-audit', '审计专员', '审计组', 16, '系统默认审计角色', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO menus (id, name, permission_key, path, parent_id, sort_order, created_at, updated_at)
VALUES
    ('menu-dashboard', '首页总览', 'dashboard:view', '/dashboard', NULL, 10, NOW(), NOW()),
    ('menu-resource', '资源中心', 'resource:view', '/resource-center', NULL, 20, NOW(), NOW()),
    ('menu-flight', '飞行任务', 'flight:view', '/flight-task', NULL, 30, NOW(), NOW()),
    ('menu-alarm', '告警处置', 'alarm:view', '/alarm-center', NULL, 40, NOW(), NOW()),
    ('menu-workflow', '流程规则', 'workflow:view', '/workflow', NULL, 50, NOW(), NOW()),
    ('menu-algorithm', '算法中心', 'algorithm:view', '/algorithm-center', NULL, 60, NOW(), NOW()),
    ('menu-admin', '系统管理', 'admin:view', '/system-admin', NULL, 70, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO users (id, username, display_name, password_hash, department_id, role_id, status, last_login_at, created_at, updated_at)
VALUES
    ('user-admin', 'admin', '调度管理员', '123456', 'dept-ops', 'role-admin', 'active', NULL, NOW(), NOW()),
    ('user-ops', 'ops', '李沐', '123456', 'dept-ops', 'role-ops', 'active', NULL, NOW(), NOW()),
    ('user-audit', 'audit', '张静', '123456', 'dept-safety', 'role-audit', 'locked', NULL, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO role_menu_bindings (role_id, menu_id, created_at)
VALUES
    ('role-admin', 'menu-dashboard', NOW()),
    ('role-admin', 'menu-resource', NOW()),
    ('role-admin', 'menu-flight', NOW()),
    ('role-admin', 'menu-alarm', NOW()),
    ('role-admin', 'menu-workflow', NOW()),
    ('role-admin', 'menu-algorithm', NOW()),
    ('role-admin', 'menu-admin', NOW()),
    ('role-ops', 'menu-dashboard', NOW()),
    ('role-ops', 'menu-resource', NOW()),
    ('role-ops', 'menu-flight', NOW()),
    ('role-ops', 'menu-alarm', NOW()),
    ('role-ops', 'menu-workflow', NOW()),
    ('role-audit', 'menu-dashboard', NOW()),
    ('role-audit', 'menu-alarm', NOW()),
    ('role-audit', 'menu-admin', NOW())
ON CONFLICT (role_id, menu_id) DO NOTHING;
