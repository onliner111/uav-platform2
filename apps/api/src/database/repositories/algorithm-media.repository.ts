import { Injectable } from '@nestjs/common';
import type { AlgorithmRunSummary, AlgorithmSummary, MediaAssetSummary } from '@uav/shared';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from '../database.service';

type CountRow = { count: string | number };

type AlgorithmRow = {
  id: string;
  name: string;
  version: string;
  status: '已发布' | '测试中' | '停用';
};

type AlgorithmRunRow = {
  id: string;
  scenario: string;
  algorithm_id: string;
  algorithm_name: string;
  algorithm_status: '已发布' | '测试中' | '停用';
  status: '待执行' | '运行中' | '已完成';
};

type MediaAssetRow = {
  id: string;
  drone_id: string;
  task_id: string | null;
  alarm_id: string | null;
  type: 'image' | 'video';
  bucket: string;
  object_key: string;
  url: string;
  captured_at: string | Date;
  status: 'indexed' | 'processing' | 'archived';
};

@Injectable()
export class AlgorithmMediaRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async getOverview() {
    const [algorithms, runningJobs, runs] = await Promise.all([
      this.databaseService.query<CountRow>('SELECT COUNT(*)::int AS count FROM algorithms'),
      this.databaseService.query<CountRow>(`SELECT COUNT(*)::int AS count FROM algorithm_runs WHERE status = '运行中'`),
      this.databaseService.query<CountRow>('SELECT COUNT(*)::int AS count FROM algorithm_runs'),
    ]);

    return {
      repositoryItems: Number(algorithms.rows[0]?.count ?? 0),
      runningJobs: Number(runningJobs.rows[0]?.count ?? 0),
      bindings: Number(runs.rows[0]?.count ?? 0),
    };
  }

  async listAlgorithms() {
    const result = await this.databaseService.query<AlgorithmRow>(
      `SELECT id, name, version, status FROM algorithms ORDER BY created_at DESC`,
    );
    return result.rows.map((row) => this.mapAlgorithm(row));
  }

  async findAlgorithmById(id: string) {
    const result = await this.databaseService.query<AlgorithmRow>(
      `SELECT id, name, version, status FROM algorithms WHERE id = $1`,
      [id],
    );
    return result.rows[0] ? this.mapAlgorithm(result.rows[0]) : null;
  }

  async findAlgorithmByName(name: string) {
    const result = await this.databaseService.query<AlgorithmRow>(
      `SELECT id, name, version, status FROM algorithms WHERE LOWER(name) = LOWER($1)`,
      [name],
    );
    return result.rows[0] ? this.mapAlgorithm(result.rows[0]) : null;
  }

  async createAlgorithm(dto: { name: string; version: string; status: AlgorithmSummary['status'] }) {
    const id = `algo-${randomUUID()}`;
    await this.databaseService.query(
      `
        INSERT INTO algorithms (id, name, version, status, created_at, updated_at)
        VALUES ($1, $2, $3, $4, NOW(), NOW())
      `,
      [id, dto.name, dto.version, dto.status],
    );
    return this.findAlgorithmById(id);
  }

  async updateAlgorithm(id: string, dto: { name?: string; version?: string; status?: AlgorithmSummary['status'] }) {
    const existing = await this.findAlgorithmById(id);
    await this.databaseService.query(
      `
        UPDATE algorithms
        SET name = $2,
            version = $3,
            status = $4,
            updated_at = NOW()
        WHERE id = $1
      `,
      [
        id,
        dto.name ?? existing?.name ?? '',
        dto.version ?? existing?.version ?? '',
        dto.status ?? existing?.status ?? '测试中',
      ],
    );
    return this.findAlgorithmById(id);
  }

  async removeAlgorithm(id: string) {
    const algorithm = await this.findAlgorithmById(id);
    await this.databaseService.query(`DELETE FROM algorithms WHERE id = $1`, [id]);
    return algorithm;
  }

  async listRuns() {
    const result = await this.databaseService.query<AlgorithmRunRow>(
      `
        SELECT ar.id, ar.scenario, ar.algorithm_id, a.name AS algorithm_name, a.status AS algorithm_status, ar.status
        FROM algorithm_runs ar
        INNER JOIN algorithms a ON a.id = ar.algorithm_id
        ORDER BY ar.created_at DESC
      `,
    );
    return result.rows.map((row) => this.mapRun(row));
  }

  async findRunById(id: string) {
    const result = await this.databaseService.query<AlgorithmRunRow>(
      `
        SELECT ar.id, ar.scenario, ar.algorithm_id, a.name AS algorithm_name, a.status AS algorithm_status, ar.status
        FROM algorithm_runs ar
        INNER JOIN algorithms a ON a.id = ar.algorithm_id
        WHERE ar.id = $1
      `,
      [id],
    );
    return result.rows[0] ?? null;
  }

  async createRun(dto: { scenario: string; algorithmId: string; status: AlgorithmRunSummary['status'] }) {
    const id = `run-${randomUUID()}`;
    await this.databaseService.query(
      `
        INSERT INTO algorithm_runs (id, scenario, algorithm_id, status, result_summary, created_at, updated_at)
        VALUES ($1, $2, $3, $4, NULL, NOW(), NOW())
      `,
      [id, dto.scenario, dto.algorithmId, dto.status],
    );
    return this.findRunSummaryById(id);
  }

  async updateRun(id: string, dto: { scenario?: string; algorithmId?: string; status?: AlgorithmRunSummary['status'] }) {
    const existing = await this.findRunById(id);
    await this.databaseService.query(
      `
        UPDATE algorithm_runs
        SET scenario = $2,
            algorithm_id = $3,
            status = $4,
            updated_at = NOW()
        WHERE id = $1
      `,
      [
        id,
        dto.scenario ?? existing?.scenario ?? '',
        dto.algorithmId ?? existing?.algorithm_id ?? '',
        dto.status ?? existing?.status ?? '待执行',
      ],
    );
    return this.findRunSummaryById(id);
  }

  async removeRun(id: string) {
    const run = await this.findRunSummaryById(id);
    await this.databaseService.query(`DELETE FROM algorithm_runs WHERE id = $1`, [id]);
    return run;
  }

  async findRunSummaryById(id: string) {
    const row = await this.findRunById(id);
    return row ? this.mapRun(row) : null;
  }

  async listAssets(droneId?: string, taskId?: string) {
    if (droneId && taskId) {
      const result = await this.databaseService.query<MediaAssetRow>(
        `
          SELECT id, drone_id, task_id, alarm_id, type, bucket, object_key, url, captured_at, status
          FROM media_assets
          WHERE drone_id = $1 AND task_id = $2
          ORDER BY captured_at DESC
        `,
        [droneId, taskId],
      );
      return result.rows.map((row) => this.mapAsset(row));
    }

    if (droneId) {
      const result = await this.databaseService.query<MediaAssetRow>(
        `
          SELECT id, drone_id, task_id, alarm_id, type, bucket, object_key, url, captured_at, status
          FROM media_assets
          WHERE drone_id = $1
          ORDER BY captured_at DESC
        `,
        [droneId],
      );
      return result.rows.map((row) => this.mapAsset(row));
    }

    if (taskId) {
      const result = await this.databaseService.query<MediaAssetRow>(
        `
          SELECT id, drone_id, task_id, alarm_id, type, bucket, object_key, url, captured_at, status
          FROM media_assets
          WHERE task_id = $1
          ORDER BY captured_at DESC
        `,
        [taskId],
      );
      return result.rows.map((row) => this.mapAsset(row));
    }

    const result = await this.databaseService.query<MediaAssetRow>(
      `
        SELECT id, drone_id, task_id, alarm_id, type, bucket, object_key, url, captured_at, status
        FROM media_assets
        ORDER BY captured_at DESC
      `,
    );
    return result.rows.map((row) => this.mapAsset(row));
  }

  async findAssetById(id: string) {
    const result = await this.databaseService.query<MediaAssetRow>(
      `
        SELECT id, drone_id, task_id, alarm_id, type, bucket, object_key, url, captured_at, status
        FROM media_assets
        WHERE id = $1
      `,
      [id],
    );
    return result.rows[0] ? this.mapAsset(result.rows[0]) : null;
  }

  async findAssetByObjectKey(objectKey: string) {
    const result = await this.databaseService.query<MediaAssetRow>(
      `
        SELECT id, drone_id, task_id, alarm_id, type, bucket, object_key, url, captured_at, status
        FROM media_assets
        WHERE object_key = $1
      `,
      [objectKey],
    );
    return result.rows[0] ? this.mapAsset(result.rows[0]) : null;
  }

  async createAsset(dto: {
    droneId: string;
    taskId?: string | null;
    alarmId?: string | null;
    type: MediaAssetSummary['type'];
    bucket: string;
    objectKey: string;
    url: string;
    capturedAt: string;
    status: MediaAssetSummary['status'];
  }) {
    const id = `asset-${randomUUID()}`;
    await this.databaseService.query(
      `
        INSERT INTO media_assets (id, drone_id, task_id, alarm_id, type, bucket, object_key, url, captured_at, status, created_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::timestamptz, $10, NOW())
      `,
      [id, dto.droneId, dto.taskId ?? null, dto.alarmId ?? null, dto.type, dto.bucket, dto.objectKey, dto.url, dto.capturedAt, dto.status],
    );
    return this.findAssetById(id);
  }

  async hasDrone(id: string) {
    const result = await this.databaseService.query<CountRow>(`SELECT COUNT(*)::int AS count FROM drones WHERE id = $1`, [id]);
    return Number(result.rows[0]?.count ?? 0) > 0;
  }

  async hasTask(id: string) {
    const result = await this.databaseService.query<CountRow>(`SELECT COUNT(*)::int AS count FROM flight_tasks WHERE id = $1`, [id]);
    return Number(result.rows[0]?.count ?? 0) > 0;
  }

  async hasAlarm(id: string) {
    const result = await this.databaseService.query<CountRow>(`SELECT COUNT(*)::int AS count FROM alarm_events WHERE id = $1`, [id]);
    return Number(result.rows[0]?.count ?? 0) > 0;
  }

  private mapAlgorithm(row: AlgorithmRow) {
    return {
      id: row.id,
      name: row.name,
      version: row.version,
      status: row.status,
    } satisfies AlgorithmSummary;
  }

  private mapRun(row: AlgorithmRunRow) {
    return {
      id: row.id,
      scenario: row.scenario,
      algorithm: row.algorithm_name,
      status: row.status,
    } satisfies AlgorithmRunSummary;
  }

  private mapAsset(row: MediaAssetRow) {
    return {
      id: row.id,
      droneId: row.drone_id,
      taskId: row.task_id,
      alarmId: row.alarm_id,
      type: row.type,
      bucket: row.bucket,
      objectKey: row.object_key,
      url: row.url,
      capturedAt: row.captured_at instanceof Date ? row.captured_at.toISOString() : new Date(row.captured_at).toISOString(),
      status: row.status,
    } satisfies MediaAssetSummary;
  }
}
