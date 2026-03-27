import { Injectable } from '@nestjs/common';
import type { AuditLogSummary, DroneHeartbeatEvent, DroneLiveState, DroneTelemetryEvent, EventReplayRecord, EventReplayTopic, TelemetryTrackPoint } from '@uav/shared';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from '../database.service';

type DroneLiveStateRow = {
  drone_id: string;
  drone_code: string;
  task_id: string | null;
  online: boolean;
  battery: string | number;
  speed: string | number;
  heading: string | number;
  signal: string | number;
  longitude: string | number;
  latitude: string | number;
  altitude: string | number;
  reported_at: string | Date;
};

type TelemetryRow = {
  drone_id: string;
  task_id: string | null;
  reported_at: string | Date;
  battery: string | number;
  speed: string | number;
  heading: string | number;
  signal: string | number;
  longitude: string | number;
  latitude: string | number;
  altitude: string | number;
};

type ReplayRow = {
  id: string;
  topic: EventReplayTopic;
  type: string;
  source: string;
  entity_id: string | null;
  timestamp: string | Date;
  payload_json: unknown;
};

type AuditRow = {
  id: string;
  operator: string;
  action: string;
  time: string;
};

@Injectable()
export class RealtimeAuditRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async listDroneStates() {
    const result = await this.databaseService.query<DroneLiveStateRow>(
      `
        SELECT drone_id, drone_code, task_id, online, battery, speed, heading, signal, longitude, latitude, altitude, reported_at
        FROM drone_live_states
        ORDER BY reported_at DESC
      `,
    );
    return result.rows.map((row) => this.mapDroneState(row));
  }

  async findDroneState(droneId: string) {
    const result = await this.databaseService.query<DroneLiveStateRow>(
      `
        SELECT drone_id, drone_code, task_id, online, battery, speed, heading, signal, longitude, latitude, altitude, reported_at
        FROM drone_live_states
        WHERE drone_id = $1
      `,
      [droneId],
    );
    return result.rows[0] ? this.mapDroneState(result.rows[0]) : null;
  }

  async upsertDroneLiveState(event: DroneHeartbeatEvent | DroneTelemetryEvent) {
    const existing = await this.findDroneState(event.droneId);
    const liveState =
      'position' in event
        ? {
            droneId: event.droneId,
            droneCode: event.droneCode,
            taskId: event.taskId ?? existing?.taskId ?? null,
            online: true,
            battery: event.battery,
            speed: event.speed,
            heading: event.heading,
            signal: event.signal,
            timestamp: event.timestamp,
            position: event.position,
          }
        : {
            droneId: event.droneId,
            droneCode: event.droneCode,
            taskId: existing?.taskId ?? null,
            online: event.online,
            battery: existing?.battery ?? 100,
            speed: existing?.speed ?? 0,
            heading: existing?.heading ?? 0,
            signal: existing?.signal ?? 100,
            timestamp: event.timestamp,
            position: existing?.position ?? { longitude: 0, latitude: 0, altitude: 0 },
          };

    await this.databaseService.query(
      `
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
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::timestamptz, NOW())
        ON CONFLICT (drone_id)
        DO UPDATE SET
          drone_code = EXCLUDED.drone_code,
          task_id = EXCLUDED.task_id,
          online = EXCLUDED.online,
          battery = EXCLUDED.battery,
          speed = EXCLUDED.speed,
          heading = EXCLUDED.heading,
          signal = EXCLUDED.signal,
          longitude = EXCLUDED.longitude,
          latitude = EXCLUDED.latitude,
          altitude = EXCLUDED.altitude,
          reported_at = EXCLUDED.reported_at,
          updated_at = NOW()
      `,
      [
        liveState.droneId,
        liveState.droneCode,
        liveState.taskId,
        liveState.online,
        liveState.battery,
        liveState.speed,
        liveState.heading,
        liveState.signal,
        liveState.position.longitude,
        liveState.position.latitude,
        liveState.position.altitude,
        liveState.timestamp,
      ],
    );

    return liveState;
  }

  async appendTelemetryPoint(point: TelemetryTrackPoint & { taskId?: string | null }) {
    await this.databaseService.query(
      `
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
        VALUES ($1, $2, $3, $4::timestamptz, $5, $6, $7, $8, $9, $10, $11, NOW())
      `,
      [
        `track-${randomUUID()}`,
        point.droneId,
        point.taskId ?? null,
        point.timestamp,
        point.battery,
        point.speed,
        point.heading,
        point.signal,
        point.position.longitude,
        point.position.latitude,
        point.position.altitude,
      ],
    );
  }

  async listTelemetryHistory(droneId?: string, limit = 100) {
    const safeLimit = Math.max(1, Math.min(limit, 1000));
    if (droneId) {
      const result = await this.databaseService.query<TelemetryRow>(
        `
          SELECT drone_id, task_id, reported_at, battery, speed, heading, signal, longitude, latitude, altitude
          FROM telemetry_track_points
          WHERE drone_id = $1
          ORDER BY reported_at DESC
          LIMIT $2
        `,
        [droneId, safeLimit],
      );
      return result.rows.map((row) => this.mapTelemetry(row));
    }

    const result = await this.databaseService.query<TelemetryRow>(
      `
        SELECT drone_id, task_id, reported_at, battery, speed, heading, signal, longitude, latitude, altitude
        FROM telemetry_track_points
        ORDER BY reported_at DESC
        LIMIT $1
      `,
      [safeLimit],
    );
    return result.rows.map((row) => this.mapTelemetry(row));
  }

  async appendEventReplay(record: EventReplayRecord) {
    await this.databaseService.query(
      `
        INSERT INTO event_replay_records (id, topic, type, source, entity_id, timestamp, payload_json)
        VALUES ($1, $2, $3, $4, $5, $6::timestamptz, $7::jsonb)
      `,
      [record.id, record.topic, record.type, record.source, record.entityId ?? null, record.timestamp, JSON.stringify(record.payload)],
    );
  }

  async listReplay(topic?: EventReplayTopic, entityId?: string, limit = 100) {
    const safeLimit = Math.max(1, Math.min(limit, 1000));

    if (topic && entityId) {
      const result = await this.databaseService.query<ReplayRow>(
        `
          SELECT id, topic, type, source, entity_id, timestamp, payload_json
          FROM event_replay_records
          WHERE topic = $1 AND entity_id = $2
          ORDER BY timestamp DESC
          LIMIT $3
        `,
        [topic, entityId, safeLimit],
      );
      return result.rows.map((row) => this.mapReplay(row));
    }

    if (topic) {
      const result = await this.databaseService.query<ReplayRow>(
        `
          SELECT id, topic, type, source, entity_id, timestamp, payload_json
          FROM event_replay_records
          WHERE topic = $1
          ORDER BY timestamp DESC
          LIMIT $2
        `,
        [topic, safeLimit],
      );
      return result.rows.map((row) => this.mapReplay(row));
    }

    if (entityId) {
      const result = await this.databaseService.query<ReplayRow>(
        `
          SELECT id, topic, type, source, entity_id, timestamp, payload_json
          FROM event_replay_records
          WHERE entity_id = $1
          ORDER BY timestamp DESC
          LIMIT $2
        `,
        [entityId, safeLimit],
      );
      return result.rows.map((row) => this.mapReplay(row));
    }

    const result = await this.databaseService.query<ReplayRow>(
      `
        SELECT id, topic, type, source, entity_id, timestamp, payload_json
        FROM event_replay_records
        ORDER BY timestamp DESC
        LIMIT $1
      `,
      [safeLimit],
    );
    return result.rows.map((row) => this.mapReplay(row));
  }

  async appendAuditLog(logType: 'login' | 'operation', operator: string, action: string) {
    await this.databaseService.query(
      `
        INSERT INTO audit_logs (id, log_type, operator, action, created_at)
        VALUES ($1, $2, $3, $4, NOW())
      `,
      [`${logType}-${randomUUID()}`, logType, operator, action],
    );
  }

  async listLoginLogs() {
    const result = await this.databaseService.query<AuditRow>(
      `
        SELECT id, operator, action, TO_CHAR(created_at AT TIME ZONE 'Asia/Shanghai', 'YYYY-MM-DD HH24:MI:SS') AS time
        FROM audit_logs
        WHERE log_type = 'login'
        ORDER BY created_at DESC
      `,
    );
    return result.rows.map((row) => this.mapAudit(row));
  }

  async listOperationLogs() {
    const result = await this.databaseService.query<AuditRow>(
      `
        SELECT id, operator, action, TO_CHAR(created_at AT TIME ZONE 'Asia/Shanghai', 'YYYY-MM-DD HH24:MI:SS') AS time
        FROM audit_logs
        WHERE log_type = 'operation'
        ORDER BY created_at DESC
      `,
    );
    return result.rows.map((row) => this.mapAudit(row));
  }

  private mapDroneState(row: DroneLiveStateRow) {
    return {
      droneId: row.drone_id,
      droneCode: row.drone_code,
      taskId: row.task_id,
      online: row.online,
      battery: Number(row.battery),
      speed: Number(row.speed),
      heading: Number(row.heading),
      signal: Number(row.signal),
      timestamp: row.reported_at instanceof Date ? row.reported_at.toISOString() : new Date(row.reported_at).toISOString(),
      position: {
        longitude: Number(row.longitude),
        latitude: Number(row.latitude),
        altitude: Number(row.altitude),
      },
    } satisfies DroneLiveState;
  }

  private mapTelemetry(row: TelemetryRow) {
    return {
      droneId: row.drone_id,
      timestamp: row.reported_at instanceof Date ? row.reported_at.toISOString() : new Date(row.reported_at).toISOString(),
      battery: Number(row.battery),
      speed: Number(row.speed),
      heading: Number(row.heading),
      signal: Number(row.signal),
      position: {
        longitude: Number(row.longitude),
        latitude: Number(row.latitude),
        altitude: Number(row.altitude),
      },
    } satisfies TelemetryTrackPoint;
  }

  private mapReplay(row: ReplayRow) {
    return {
      id: row.id,
      topic: row.topic,
      type: row.type,
      source: row.source,
      entityId: row.entity_id,
      timestamp: row.timestamp instanceof Date ? row.timestamp.toISOString() : new Date(row.timestamp).toISOString(),
      payload: row.payload_json,
    } satisfies EventReplayRecord;
  }

  private mapAudit(row: AuditRow) {
    return {
      id: row.id,
      operator: row.operator,
      action: row.action,
      time: row.time,
    } satisfies AuditLogSummary;
  }
}
