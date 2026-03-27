import { Injectable } from '@nestjs/common';
import type { FlightTaskSummary, RouteSummary } from '@uav/shared';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from '../database.service';

type RouteRow = {
  id: string;
  name: string;
  shape: '点状' | '面状' | '环状';
  waypoint_count: string | number;
};

type TaskSummaryRow = {
  id: string;
  name: string;
  route_id: string;
  route_name: string;
  status: 'pending' | 'running' | 'completed';
};

type OverviewCountRow = { count: string };

type FlightRecordRow = {
  id: string;
  task_name: string;
  duration_minutes: string | number | null;
  alert_count: string | number;
};

@Injectable()
export class RouteTaskRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async getOverview() {
    const [pendingTasks, routes, records] = await Promise.all([
      this.databaseService.query<OverviewCountRow>(`SELECT COUNT(*)::int AS count FROM flight_tasks WHERE status = 'pending'`),
      this.databaseService.query<OverviewCountRow>(`SELECT COUNT(*)::int AS count FROM routes`),
      this.databaseService.query<OverviewCountRow>(`SELECT COUNT(*)::int AS count FROM flight_records`),
    ]);

    return {
      pending: Number(pendingTasks.rows[0]?.count ?? 0),
      routes: Number(routes.rows[0]?.count ?? 0),
      records: Number(records.rows[0]?.count ?? 0),
    };
  }

  async listRoutes() {
    const result = await this.databaseService.query<RouteRow>(
      `SELECT id, name, shape, waypoint_count FROM routes ORDER BY created_at DESC`,
    );

    return result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      shape: row.shape,
      waypoints: Number(row.waypoint_count),
    } satisfies RouteSummary));
  }

  async findRouteById(id: string) {
    const result = await this.databaseService.query<RouteRow>(
      `SELECT id, name, shape, waypoint_count FROM routes WHERE id = $1`,
      [id],
    );
    return result.rows[0]
      ? ({
          id: result.rows[0].id,
          name: result.rows[0].name,
          shape: result.rows[0].shape,
          waypoints: Number(result.rows[0].waypoint_count),
        } satisfies RouteSummary)
      : null;
  }

  async findRouteByName(name: string) {
    const result = await this.databaseService.query<RouteRow>(
      `SELECT id, name, shape, waypoint_count FROM routes WHERE LOWER(name) = LOWER($1)`,
      [name],
    );
    return result.rows[0]
      ? ({
          id: result.rows[0].id,
          name: result.rows[0].name,
          shape: result.rows[0].shape,
          waypoints: Number(result.rows[0].waypoint_count),
        } satisfies RouteSummary)
      : null;
  }

  async createRoute(dto: { name: string; shape: RouteSummary['shape']; waypoints: number }) {
    const id = `route-${randomUUID()}`;
    await this.databaseService.query(
      `
        INSERT INTO routes (id, name, shape, waypoint_count, status, created_at, updated_at)
        VALUES ($1, $2, $3, $4, 'active', NOW(), NOW())
      `,
      [id, dto.name, dto.shape, dto.waypoints],
    );
    return this.findRouteById(id);
  }

  async updateRoute(id: string, dto: { name?: string; shape?: RouteSummary['shape']; waypoints?: number }) {
    const existing = await this.findRouteById(id);
    await this.databaseService.query(
      `
        UPDATE routes
        SET name = $2,
            shape = $3,
            waypoint_count = $4,
            updated_at = NOW()
        WHERE id = $1
      `,
      [id, dto.name ?? existing?.name ?? '', dto.shape ?? existing?.shape ?? '点状', dto.waypoints ?? existing?.waypoints ?? 0],
    );
    return this.findRouteById(id);
  }

  async removeRoute(id: string) {
    const route = await this.findRouteById(id);
    await this.databaseService.query(`DELETE FROM routes WHERE id = $1`, [id]);
    return route;
  }

  async countTasksByRouteId(routeId: string) {
    const result = await this.databaseService.query<OverviewCountRow>(
      `SELECT COUNT(*)::int AS count FROM flight_tasks WHERE route_id = $1`,
      [routeId],
    );
    return Number(result.rows[0]?.count ?? 0);
  }

  async listTasks() {
    const result = await this.databaseService.query<TaskSummaryRow>(
      `
        SELECT t.id, t.name, t.route_id, r.name AS route_name, t.status
        FROM flight_tasks t
        INNER JOIN routes r ON r.id = t.route_id
        ORDER BY t.created_at DESC
      `,
    );

    return result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      route: row.route_name,
      status: row.status,
    } satisfies FlightTaskSummary));
  }

  async findTaskById(id: string) {
    const result = await this.databaseService.query<TaskSummaryRow>(
      `
        SELECT t.id, t.name, t.route_id, r.name AS route_name, t.status
        FROM flight_tasks t
        INNER JOIN routes r ON r.id = t.route_id
        WHERE t.id = $1
      `,
      [id],
    );
    return result.rows[0] ?? null;
  }

  async createTask(dto: { name: string; routeId: string; status: FlightTaskSummary['status'] }) {
    const id = `task-${randomUUID()}`;
    await this.databaseService.query(
      `
        INSERT INTO flight_tasks (id, name, route_id, status, created_at, updated_at)
        VALUES ($1, $2, $3, $4, NOW(), NOW())
      `,
      [id, dto.name, dto.routeId, dto.status],
    );
    return this.findTaskSummaryById(id);
  }

  async updateTask(id: string, dto: { name?: string; routeId?: string; status?: FlightTaskSummary['status'] }) {
    const existing = await this.findTaskById(id);
    await this.databaseService.query(
      `
        UPDATE flight_tasks
        SET name = $2,
            route_id = $3,
            status = $4,
            updated_at = NOW()
        WHERE id = $1
      `,
      [id, dto.name ?? existing?.name ?? '', dto.routeId ?? existing?.route_id ?? '', dto.status ?? existing?.status ?? 'pending'],
    );
    return this.findTaskSummaryById(id);
  }

  async removeTask(id: string) {
    const task = await this.findTaskSummaryById(id);
    await this.databaseService.query(`DELETE FROM flight_tasks WHERE id = $1`, [id]);
    return task;
  }

  async findTaskSummaryById(id: string) {
    const result = await this.databaseService.query<TaskSummaryRow>(
      `
        SELECT t.id, t.name, t.route_id, r.name AS route_name, t.status
        FROM flight_tasks t
        INNER JOIN routes r ON r.id = t.route_id
        WHERE t.id = $1
      `,
      [id],
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      route: row.route_name,
      status: row.status,
    } satisfies FlightTaskSummary;
  }

  async listRecords() {
    const result = await this.databaseService.query<FlightRecordRow>(
      `
        SELECT fr.id, ft.name AS task_name, fr.duration_minutes, fr.alert_count
        FROM flight_records fr
        INNER JOIN flight_tasks ft ON ft.id = fr.task_id
        ORDER BY fr.started_at DESC
      `,
    );

    return result.rows.map((row) => ({
      id: row.id,
      task: row.task_name,
      duration: `${Number(row.duration_minutes ?? 0)}min`,
      alerts: Number(row.alert_count),
    }));
  }
}
