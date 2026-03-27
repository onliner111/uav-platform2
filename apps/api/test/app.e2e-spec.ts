import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { Pool } from 'pg';
import { createClient } from 'redis';
import { AppModule } from './../src/app.module';

const migrationFiles = [
  '001_batch1_identity.sql',
  '002_batch2_resource.sql',
  '003_batch3_route_task.sql',
  '004_batch4_alarm_workflow.sql',
  '005_batch5_algorithm_media.sql',
  '006_batch6_realtime_audit.sql',
  '007_arch_p2_scale_out.sql',
  '008_arch_p2_timescale_hypertable.sql',
];

async function resetRedisState() {
  if (process.env.HOT_STATE_DRIVER !== 'redis') {
    return;
  }

  const host = process.env.REDIS_HOST ?? 'redis';
  const port = Number(process.env.REDIS_PORT ?? 6379);
  const password = process.env.REDIS_PASSWORD ?? 'redis123456';
  const client = createClient({
    url: `redis://:${encodeURIComponent(password)}@${host}:${port}`,
  });

  await client.connect();
  try {
    await client.del('uav:realtime:drone-states');
  } finally {
    await client.quit();
  }
}

async function resetPostgresState() {
  const connectionString = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  if (!connectionString) {
    throw new Error('PostgreSQL driver is enabled but DATABASE_URL/POSTGRES_URL is missing');
  }

  let pool = new Pool({ connectionString });
  let client = await pool.connect();
  try {
    await client.query('DROP EXTENSION IF EXISTS timescaledb CASCADE');
    await client.query('DROP SCHEMA IF EXISTS public CASCADE');
    await client.query('CREATE SCHEMA public');
  } finally {
    client.release();
    await pool.end();
  }

  pool = new Pool({ connectionString });
  client = await pool.connect();
  try {
    for (const file of migrationFiles) {
      const sql = await readFile(join(__dirname, '../src/database/migrations', file), 'utf8');
      await client.query(sql);
    }
  } finally {
    client.release();
    await pool.end();
  }
}

describe('AppController (e2e)', () => {
  let app: INestApplication;
  let dataFile: string;

  beforeEach(async () => {
    dataFile = join(tmpdir(), `uav-platform-test-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
    process.env.APP_DATA_PATH = dataFile;

    if (process.env.PERSISTENCE_DRIVER === 'postgres') {
      await resetPostgresState();
    }
    await resetRedisState();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  afterEach(async () => {
    if (app) {
      await app.close();
    }
    await rm(dataFile, { force: true });
  });

  it('/health (GET)', () => {
    return request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200)
      .expect(({ body }) => {
        expect(body.status).toBe('ok');
      });
  });

  it('/auth/login (POST)', () => {
    return request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        username: 'admin',
        password: '123456',
        captcha: 'A7K9',
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body.profile.name).toBe('调度管理员');
      });
  });

  it('/auth/logout (POST)', () => {
    return request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .send({})
      .expect(201)
      .expect(({ body }) => {
        expect(body.success).toBe(true);
      });
  });

  it('/org-admin/users (GET)', () => {
    return request(app.getHttpServer())
      .get('/api/v1/org-admin/users')
      .expect(200)
      .expect(({ body }) => {
        expect(Array.isArray(body)).toBe(true);
        expect(body[0].name).toBeTruthy();
      });
  });

  it('/org-admin/departments CRUD', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/v1/org-admin/departments')
      .send({
        name: '测试部门',
        manager: '测试负责人',
        userCount: 3,
      })
      .expect(201);

    expect(created.body.name).toBe('测试部门');

    const updated = await request(app.getHttpServer())
      .patch(`/api/v1/org-admin/departments/${created.body.id}`)
      .send({
        manager: '更新负责人',
        userCount: 5,
      })
      .expect(200);

    expect(updated.body.manager).toBe('更新负责人');

    await request(app.getHttpServer())
      .delete(`/api/v1/org-admin/departments/${created.body.id}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body.id).toBe(created.body.id);
      });
  });

  it('/org-admin validates references and uniqueness', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/org-admin/users')
      .send({
        name: '重复用户',
        role: '不存在角色',
        department: '运控中心',
        status: 'active',
      })
      .expect(409);

    const createdDepartment = await request(app.getHttpServer())
      .post('/api/v1/org-admin/departments')
      .send({
        name: '唯一部门',
        manager: '测试负责人',
        userCount: 0,
      })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/v1/org-admin/departments')
      .send({
        name: '唯一部门',
        manager: '另一个负责人',
        userCount: 0,
      })
      .expect(409);

    await request(app.getHttpServer()).delete('/api/v1/org-admin/departments/dept-ops').expect(409);
    await request(app.getHttpServer()).delete(`/api/v1/org-admin/departments/${createdDepartment.body.id}`).expect(200);
    await request(app.getHttpServer()).delete('/api/v1/rbac/roles/role-admin').expect(409);
  });

  it('/rbac/roles CRUD', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/v1/rbac/roles')
      .send({
        name: '测试角色',
        scope: '测试范围',
        permissions: 9,
      })
      .expect(201);

    expect(created.body.name).toBe('测试角色');

    await request(app.getHttpServer())
      .patch(`/api/v1/rbac/roles/${created.body.id}`)
      .send({
        permissions: 12,
      })
      .expect(200)
      .expect(({ body }) => {
        expect(body.permissions).toBe(12);
      });

    await request(app.getHttpServer()).delete(`/api/v1/rbac/roles/${created.body.id}`).expect(200);
  });

  it('/resources/drones (GET)', () => {
    return request(app.getHttpServer())
      .get('/api/v1/resources/drones')
      .expect(200)
      .expect(({ body }) => {
        expect(body[0].code).toBeTruthy();
      });
  });

  it('/resources/drones CRUD', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/v1/resources/drones')
      .send({
        code: 'UAV-9999',
        model: 'Matrice 4T',
        airport: '虹桥机场',
        status: 'online',
      })
      .expect(201);

    expect(created.body.code).toBe('UAV-9999');

    await request(app.getHttpServer())
      .patch(`/api/v1/resources/drones/${created.body.id}`)
      .send({
        status: 'maintenance',
      })
      .expect(200)
      .expect(({ body }) => {
        expect(body.status).toBe('maintenance');
      });

    await request(app.getHttpServer()).delete(`/api/v1/resources/drones/${created.body.id}`).expect(200);
  });

  it('/resources enforce uniqueness and airport references', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/resources/drones')
      .send({
        code: 'UAV-1001',
        model: 'Matrice 4T',
        airport: '虹桥机场',
        status: 'online',
      })
      .expect(409);

    await request(app.getHttpServer())
      .post('/api/v1/resources/drones')
      .send({
        code: 'UAV-3001',
        model: 'Matrice 4T',
        airport: '不存在机场',
        status: 'online',
      })
      .expect(409);

    await request(app.getHttpServer()).delete('/api/v1/resources/airports/airport-01').expect(409);
  });

  it('/routes (GET)', () => {
    return request(app.getHttpServer())
      .get('/api/v1/routes')
      .expect(200)
      .expect(({ body }) => {
        expect(body[0].shape).toBeTruthy();
      });
  });

  it('/routes CRUD', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/v1/routes')
      .send({
        name: '测试航线',
        shape: '点状',
        waypoints: 6,
      })
      .expect(201);

    expect(created.body.name).toBe('测试航线');

    await request(app.getHttpServer())
      .patch(`/api/v1/routes/${created.body.id}`)
      .send({
        waypoints: 8,
      })
      .expect(200)
      .expect(({ body }) => {
        expect(body.waypoints).toBe(8);
      });

    await request(app.getHttpServer()).delete(`/api/v1/routes/${created.body.id}`).expect(200);
  });

  it('/routes cannot be deleted while tasks still reference them', async () => {
    await request(app.getHttpServer()).delete('/api/v1/routes/route-01').expect(409);
  });

  it('/flight-tasks CRUD and status transition', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/v1/flight-tasks')
      .send({
        name: '测试任务',
        route: '黄浦江-01',
        status: 'pending',
      })
      .expect(201);

    expect(created.body.name).toBe('测试任务');

    await request(app.getHttpServer())
      .patch(`/api/v1/flight-tasks/${created.body.id}/status`)
      .send({ status: 'running' })
      .expect(200)
      .expect(({ body }) => {
        expect(body.status).toBe('running');
      });

    await request(app.getHttpServer()).delete(`/api/v1/flight-tasks/${created.body.id}`).expect(200);
  });

  it('/flight-tasks require existing routes and valid status transitions', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/flight-tasks')
      .send({
        name: '非法任务',
        route: '不存在航线',
        status: 'pending',
      })
      .expect(409);

    await request(app.getHttpServer())
      .patch('/api/v1/flight-tasks/task-01/status')
      .send({ status: 'completed' })
      .expect(409);
  });

  it('/alarms (GET)', () => {
    return request(app.getHttpServer())
      .get('/api/v1/alarms')
      .expect(200)
      .expect(({ body }) => {
        expect(body[0].title).toBeTruthy();
      });
  });

  it('/alarms -> work-orders transition', async () => {
    await request(app.getHttpServer()).patch('/api/v1/alarms/alarm-01/verify').send({}).expect(200);
    await request(app.getHttpServer()).patch('/api/v1/alarms/alarm-02/verify').send({}).expect(409);

    const escalated = await request(app.getHttpServer())
      .patch('/api/v1/alarms/alarm-02/escalate')
      .send({ assignee: '李沐' })
      .expect(200);

    expect(escalated.body.workOrder.title).toContain('电池电量过低');

    await request(app.getHttpServer())
      .patch(`/api/v1/work-orders/${escalated.body.workOrder.id}/status`)
      .send({ status: '处理中' })
      .expect(200)
      .expect(({ body }) => {
        expect(body.status).toBe('处理中');
      });

    await request(app.getHttpServer())
      .patch(`/api/v1/work-orders/${escalated.body.workOrder.id}/status`)
      .send({ status: '已完成' })
      .expect(200)
      .expect(({ body }) => {
        expect(body.status).toBe('已完成');
      });

    await request(app.getHttpServer())
      .get('/api/v1/alarms')
      .expect(200)
      .expect(({ body }) => {
        expect(body.find((item: { id: string; status: string }) => item.id === 'alarm-02')?.status).toBe('已处置');
      });
  });

  it('/alarms and work-orders reject invalid repeated transitions', async () => {
    await request(app.getHttpServer()).patch('/api/v1/alarms/alarm-02/verify').send({}).expect(409);
    await request(app.getHttpServer()).patch('/api/v1/alarms/alarm-01/escalate').send({ assignee: '李沐' }).expect(409);
    await request(app.getHttpServer()).patch('/api/v1/alarms/alarm-01/verify').send({}).expect(200);
    await request(app.getHttpServer()).patch('/api/v1/alarms/alarm-01/verify').send({}).expect(409);

    await request(app.getHttpServer())
      .patch('/api/v1/workflow/rules/rule-02')
      .send({ enabled: false })
      .expect(200);

    const escalated = await request(app.getHttpServer())
      .patch('/api/v1/alarms/alarm-02/escalate')
      .send({ assignee: '李沐' })
      .expect(409);

    await request(app.getHttpServer())
      .patch('/api/v1/workflow/rules/rule-02')
      .send({ enabled: true })
      .expect(200);

    const validEscalated = await request(app.getHttpServer())
      .patch('/api/v1/alarms/alarm-02/escalate')
      .send({ assignee: '李沐' })
      .expect(200);

    await request(app.getHttpServer()).patch('/api/v1/alarms/alarm-02/escalate').send({ assignee: '李沐' }).expect(409);

    await request(app.getHttpServer())
      .patch(`/api/v1/work-orders/${validEscalated.body.workOrder.id}/status`)
      .send({ status: '已完成' })
      .expect(409);
  });

  it('/algorithms (GET)', () => {
    return request(app.getHttpServer())
      .get('/api/v1/algorithms')
      .expect(200)
      .expect(({ body }) => {
        expect(body[0].name).toBeTruthy();
      });
  });

  it('/audit login-logs and operation-logs (GET)', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/audit/login-logs')
      .expect(200)
      .expect(({ body }) => {
        expect(Array.isArray(body)).toBe(true);
        expect(body[0].operator).toBeTruthy();
      });

    await request(app.getHttpServer())
      .get('/api/v1/audit/operation-logs')
      .expect(200)
      .expect(({ body }) => {
        expect(Array.isArray(body)).toBe(true);
        expect(body[0].action).toBeTruthy();
      });
  });

  it('/workflow templates/rules/event-levels CRUD', async () => {
    const createdTemplate = await request(app.getHttpServer())
      .post('/api/v1/workflow/templates')
      .send({
        name: '测试模板',
        steps: 4,
        timeout: '25m',
      })
      .expect(201);

    await request(app.getHttpServer())
      .patch(`/api/v1/workflow/templates/${createdTemplate.body.id}`)
      .send({ timeout: '35m' })
      .expect(200)
      .expect(({ body }) => {
        expect(body.timeout).toBe('35m');
      });

    const createdRule = await request(app.getHttpServer())
      .post('/api/v1/workflow/rules')
      .send({
        name: '测试规则',
        target: '测试场景',
        enabled: true,
      })
      .expect(201);

    await request(app.getHttpServer())
      .patch(`/api/v1/workflow/rules/${createdRule.body.id}`)
      .send({ enabled: false })
      .expect(200)
      .expect(({ body }) => {
        expect(body.enabled).toBe(false);
      });

    const createdLevel = await request(app.getHttpServer())
      .post('/api/v1/workflow/event-levels')
      .send({
        name: '测试等级',
        severity: 4,
        timeout: '45m',
      })
      .expect(201);

    await request(app.getHttpServer())
      .patch(`/api/v1/workflow/event-levels/${createdLevel.body.id}`)
      .send({ timeout: '50m' })
      .expect(200)
      .expect(({ body }) => {
        expect(body.timeout).toBe('50m');
      });

    await request(app.getHttpServer()).delete(`/api/v1/workflow/templates/${createdTemplate.body.id}`).expect(200);
    await request(app.getHttpServer()).delete(`/api/v1/workflow/rules/${createdRule.body.id}`).expect(200);
    await request(app.getHttpServer()).delete(`/api/v1/workflow/event-levels/${createdLevel.body.id}`).expect(200);
  });

  it('/workflow enforces unique names and unique severity', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/workflow/templates')
      .send({
        name: '高等级告警处置',
        steps: 4,
        timeout: '25m',
      })
      .expect(409);

    await request(app.getHttpServer())
      .post('/api/v1/workflow/event-levels')
      .send({
        name: '重复等级',
        severity: 1,
        timeout: '12m',
      })
      .expect(409);
  });

  it('/algorithms and runs CRUD', async () => {
    const createdAlgorithm = await request(app.getHttpServer())
      .post('/api/v1/algorithms')
      .send({
        name: '测试算法',
        version: 'v0.1',
        status: '测试中',
      })
      .expect(201);

    await request(app.getHttpServer())
      .patch(`/api/v1/algorithms/${createdAlgorithm.body.id}`)
      .send({ status: '已发布' })
      .expect(200)
      .expect(({ body }) => {
        expect(body.status).toBe('已发布');
      });

    const createdRun = await request(app.getHttpServer())
      .post('/api/v1/algorithms/runs')
      .send({
        scenario: '测试场景',
        algorithm: '测试算法',
        status: '待执行',
      })
      .expect(201);

    await request(app.getHttpServer())
      .patch(`/api/v1/algorithms/runs/${createdRun.body.id}/status`)
      .send({ status: '运行中' })
      .expect(200)
      .expect(({ body }) => {
        expect(body.status).toBe('运行中');
      });

    await request(app.getHttpServer()).delete(`/api/v1/algorithms/runs/${createdRun.body.id}`).expect(200);
    await request(app.getHttpServer()).delete(`/api/v1/algorithms/${createdAlgorithm.body.id}`).expect(200);
  });

  it('/algorithm runs require available algorithms and valid status transitions', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/algorithms/runs')
      .send({
        scenario: '非法场景',
        algorithm: '不存在算法',
        status: '待执行',
      })
      .expect(409);

    const createdAlgorithm = await request(app.getHttpServer())
      .post('/api/v1/algorithms')
      .send({
        name: '停用算法',
        version: 'v0.9',
        status: '停用',
      })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/v1/algorithms/runs')
      .send({
        scenario: '禁用测试',
        algorithm: '停用算法',
        status: '待执行',
      })
      .expect(409);

    await request(app.getHttpServer())
      .patch('/api/v1/algorithms/runs/run-01/status')
      .send({ status: '待执行' })
      .expect(409);

    await request(app.getHttpServer()).delete(`/api/v1/algorithms/${createdAlgorithm.body.id}`).expect(200);
  });

  it('/algorithms enforce unique names and propagate rename to runs', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/algorithms')
      .send({
        name: '目标检测',
        version: 'v9.9',
        status: '测试中',
      })
      .expect(409);

    const createdAlgorithm = await request(app.getHttpServer())
      .post('/api/v1/algorithms')
      .send({
        name: '重命名算法',
        version: 'v1.0',
        status: '已发布',
      })
      .expect(201);

    const createdRun = await request(app.getHttpServer())
      .post('/api/v1/algorithms/runs')
      .send({
        scenario: '联动测试',
        algorithm: '重命名算法',
        status: '待执行',
      })
      .expect(201);

    await request(app.getHttpServer())
      .patch(`/api/v1/algorithms/${createdAlgorithm.body.id}`)
      .send({ name: '重命名算法-正式版' })
      .expect(200);

    await request(app.getHttpServer())
      .get('/api/v1/algorithms/runs')
      .expect(200)
      .expect(({ body }) => {
        expect(body.find((item: { id: string; algorithm: string }) => item.id === createdRun.body.id)?.algorithm).toBe(
          '重命名算法-正式版',
        );
      });
  });

  it('/ingest and /realtime provide reduced-scale device simulation flow', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/ingest/heartbeat')
      .send({
        droneId: 'drone-01',
        droneCode: 'UAV-1001',
        timestamp: '2026-03-24T02:00:00.000Z',
        online: true,
        airport: '虹桥机场',
      })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/v1/ingest/telemetry')
      .send({
        droneId: 'drone-01',
        droneCode: 'UAV-1001',
        taskId: 'task-02',
        timestamp: '2026-03-24T02:01:00.000Z',
        battery: 74,
        speed: 13.2,
        heading: 88,
        signal: 95,
        position: {
          longitude: 121.478,
          latitude: 31.229,
          altitude: 126,
        },
      })
      .expect(201);

    await request(app.getHttpServer())
      .get('/api/v1/realtime/drones/drone-01')
      .expect(200)
      .expect(({ body }) => {
        expect(body.online).toBe(true);
        expect(body.battery).toBe(74);
      });

    await request(app.getHttpServer())
      .get('/api/v1/realtime/telemetry/history?droneId=drone-01&limit=2')
      .expect(200)
      .expect(({ body }) => {
        expect(Array.isArray(body)).toBe(true);
        expect(body[0].droneId).toBe('drone-01');
      });

    await request(app.getHttpServer())
      .get('/api/v1/events/replay?topic=drone.telemetry')
      .expect(200)
      .expect(({ body }) => {
        expect(body[0].topic).toBe('drone.telemetry');
      });
  });

  it('/media/assets indexes metadata and emits replay records', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/v1/media/assets')
      .send({
        droneId: 'drone-01',
        taskId: 'task-02',
        alarmId: 'alarm-02',
        type: 'image',
        bucket: 'uav-media',
        objectKey: '2026/03/24/drone-01/test-1.jpg',
        url: 'minio://uav-media/2026/03/24/drone-01/test-1.jpg',
        capturedAt: '2026-03-24T02:05:00.000Z',
      })
      .expect(201);

    expect(created.body.objectKey).toContain('test-1.jpg');

    await request(app.getHttpServer())
      .get('/api/v1/media/assets?droneId=drone-01')
      .expect(200)
      .expect(({ body }) => {
        expect(body.some((item: { id: string }) => item.id === created.body.id)).toBe(true);
      });

    await request(app.getHttpServer())
      .get('/api/v1/events/replay?topic=media.ingested')
      .expect(200)
      .expect(({ body }) => {
        expect(body[0].topic).toBe('media.ingested');
      });
  });
});
