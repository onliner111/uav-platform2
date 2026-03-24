import { Injectable } from '@nestjs/common';
import type { AirportSummary, DroneSummary, PayloadSummary, PilotSummary } from '@uav/shared';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from '../database.service';

type AirportRow = { id: string; name: string; city: string; pads: string | number };
type PayloadRow = { id: string; name: string; type: string; stock: string | number };
type PilotRow = { id: string; name: string; level: string; status: 'on-duty' | 'training' | 'offline' };
type DroneSummaryRow = {
  id: string;
  code: string;
  model: string;
  airport_name: string;
  status: 'online' | 'maintenance' | 'offline';
};
type DroneRecordRow = DroneSummaryRow & { airport_id: string };

@Injectable()
export class ResourceRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async getOverview() {
    const [drones, airports, payloads, pilots] = await Promise.all([
      this.databaseService.query<{ count: string }>('SELECT COUNT(*)::int AS count FROM drones'),
      this.databaseService.query<{ count: string }>('SELECT COUNT(*)::int AS count FROM airports'),
      this.databaseService.query<{ count: string }>('SELECT COUNT(*)::int AS count FROM payloads'),
      this.databaseService.query<{ count: string }>('SELECT COUNT(*)::int AS count FROM pilots'),
    ]);

    return {
      drones: Number(drones.rows[0]?.count ?? 0),
      airports: Number(airports.rows[0]?.count ?? 0),
      payloads: Number(payloads.rows[0]?.count ?? 0),
      pilots: Number(pilots.rows[0]?.count ?? 0),
    };
  }

  async listAirports() {
    const result = await this.databaseService.query<AirportRow>(
      `SELECT id, name, city, pads FROM airports ORDER BY created_at DESC`,
    );
    return result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      city: row.city,
      pads: Number(row.pads),
    } satisfies AirportSummary));
  }

  async findAirportByName(name: string) {
    const result = await this.databaseService.query<AirportRow>(
      `SELECT id, name, city, pads FROM airports WHERE LOWER(name) = LOWER($1)`,
      [name],
    );
    return result.rows[0]
      ? ({
          id: result.rows[0].id,
          name: result.rows[0].name,
          city: result.rows[0].city,
          pads: Number(result.rows[0].pads),
        } satisfies AirportSummary)
      : null;
  }

  async findAirportById(id: string) {
    const result = await this.databaseService.query<AirportRow>(
      `SELECT id, name, city, pads FROM airports WHERE id = $1`,
      [id],
    );
    return result.rows[0]
      ? ({
          id: result.rows[0].id,
          name: result.rows[0].name,
          city: result.rows[0].city,
          pads: Number(result.rows[0].pads),
        } satisfies AirportSummary)
      : null;
  }

  async createAirport(dto: { name: string; city: string; pads: number }) {
    const id = `airport-${randomUUID()}`;
    await this.databaseService.query(
      `
        INSERT INTO airports (id, name, city, pads, longitude, latitude, status, created_at, updated_at)
        VALUES ($1, $2, $3, $4, NULL, NULL, 'active', NOW(), NOW())
      `,
      [id, dto.name, dto.city, dto.pads],
    );
    return this.findAirportById(id);
  }

  async updateAirport(id: string, dto: { name?: string; city?: string; pads?: number }) {
    const existing = await this.findAirportById(id);
    await this.databaseService.query(
      `
        UPDATE airports
        SET name = $2,
            city = $3,
            pads = $4,
            updated_at = NOW()
        WHERE id = $1
      `,
      [id, dto.name ?? existing?.name ?? '', dto.city ?? existing?.city ?? '', dto.pads ?? existing?.pads ?? 0],
    );
    return this.findAirportById(id);
  }

  async removeAirport(id: string) {
    const airport = await this.findAirportById(id);
    await this.databaseService.query(`DELETE FROM airports WHERE id = $1`, [id]);
    return airport;
  }

  async countDronesByAirportId(airportId: string) {
    const result = await this.databaseService.query<{ count: string }>(
      `SELECT COUNT(*)::int AS count FROM drones WHERE airport_id = $1`,
      [airportId],
    );
    return Number(result.rows[0]?.count ?? 0);
  }

  async listPayloads() {
    const result = await this.databaseService.query<PayloadRow>(
      `SELECT id, name, type, stock FROM payloads ORDER BY created_at DESC`,
    );
    return result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      type: row.type,
      stock: Number(row.stock),
    } satisfies PayloadSummary));
  }

  async findPayloadByName(name: string) {
    const result = await this.databaseService.query<PayloadRow>(
      `SELECT id, name, type, stock FROM payloads WHERE LOWER(name) = LOWER($1)`,
      [name],
    );
    return result.rows[0]
      ? ({
          id: result.rows[0].id,
          name: result.rows[0].name,
          type: result.rows[0].type,
          stock: Number(result.rows[0].stock),
        } satisfies PayloadSummary)
      : null;
  }

  async findPayloadById(id: string) {
    const result = await this.databaseService.query<PayloadRow>(
      `SELECT id, name, type, stock FROM payloads WHERE id = $1`,
      [id],
    );
    return result.rows[0]
      ? ({
          id: result.rows[0].id,
          name: result.rows[0].name,
          type: result.rows[0].type,
          stock: Number(result.rows[0].stock),
        } satisfies PayloadSummary)
      : null;
  }

  async createPayload(dto: { name: string; type: string; stock: number }) {
    const id = `payload-${randomUUID()}`;
    await this.databaseService.query(
      `
        INSERT INTO payloads (id, name, type, stock, status, created_at, updated_at)
        VALUES ($1, $2, $3, $4, 'active', NOW(), NOW())
      `,
      [id, dto.name, dto.type, dto.stock],
    );
    return this.findPayloadById(id);
  }

  async updatePayload(id: string, dto: { name?: string; type?: string; stock?: number }) {
    const existing = await this.findPayloadById(id);
    await this.databaseService.query(
      `
        UPDATE payloads
        SET name = $2,
            type = $3,
            stock = $4,
            updated_at = NOW()
        WHERE id = $1
      `,
      [id, dto.name ?? existing?.name ?? '', dto.type ?? existing?.type ?? '', dto.stock ?? existing?.stock ?? 0],
    );
    return this.findPayloadById(id);
  }

  async removePayload(id: string) {
    const payload = await this.findPayloadById(id);
    await this.databaseService.query(`DELETE FROM payloads WHERE id = $1`, [id]);
    return payload;
  }

  async listPilots() {
    const result = await this.databaseService.query<PilotRow>(
      `SELECT id, name, level, status FROM pilots ORDER BY created_at DESC`,
    );
    return result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      level: row.level,
      status: row.status,
    } satisfies PilotSummary));
  }

  async findPilotByName(name: string) {
    const result = await this.databaseService.query<PilotRow>(
      `SELECT id, name, level, status FROM pilots WHERE LOWER(name) = LOWER($1)`,
      [name],
    );
    return result.rows[0]
      ? ({
          id: result.rows[0].id,
          name: result.rows[0].name,
          level: result.rows[0].level,
          status: result.rows[0].status,
        } satisfies PilotSummary)
      : null;
  }

  async findPilotById(id: string) {
    const result = await this.databaseService.query<PilotRow>(
      `SELECT id, name, level, status FROM pilots WHERE id = $1`,
      [id],
    );
    return result.rows[0]
      ? ({
          id: result.rows[0].id,
          name: result.rows[0].name,
          level: result.rows[0].level,
          status: result.rows[0].status,
        } satisfies PilotSummary)
      : null;
  }

  async createPilot(dto: { name: string; level: string; status: PilotSummary['status'] }) {
    const id = `pilot-${randomUUID()}`;
    await this.databaseService.query(
      `
        INSERT INTO pilots (id, name, level, status, phone, created_at, updated_at)
        VALUES ($1, $2, $3, $4, NULL, NOW(), NOW())
      `,
      [id, dto.name, dto.level, dto.status],
    );
    return this.findPilotById(id);
  }

  async updatePilot(id: string, dto: { name?: string; level?: string; status?: PilotSummary['status'] }) {
    const existing = await this.findPilotById(id);
    await this.databaseService.query(
      `
        UPDATE pilots
        SET name = $2,
            level = $3,
            status = $4,
            updated_at = NOW()
        WHERE id = $1
      `,
      [id, dto.name ?? existing?.name ?? '', dto.level ?? existing?.level ?? '', dto.status ?? existing?.status ?? 'offline'],
    );
    return this.findPilotById(id);
  }

  async removePilot(id: string) {
    const pilot = await this.findPilotById(id);
    await this.databaseService.query(`DELETE FROM pilots WHERE id = $1`, [id]);
    return pilot;
  }

  async listDrones() {
    const result = await this.databaseService.query<DroneSummaryRow>(
      `
        SELECT d.id, d.code, d.model, a.name AS airport_name, d.status
        FROM drones d
        INNER JOIN airports a ON a.id = d.airport_id
        ORDER BY d.created_at DESC
      `,
    );
    return result.rows.map((row) => ({
      id: row.id,
      code: row.code,
      model: row.model,
      airport: row.airport_name,
      status: row.status,
    } satisfies DroneSummary));
  }

  async findDroneByCode(code: string) {
    const result = await this.databaseService.query<DroneSummaryRow>(
      `
        SELECT d.id, d.code, d.model, a.name AS airport_name, d.status
        FROM drones d
        INNER JOIN airports a ON a.id = d.airport_id
        WHERE LOWER(d.code) = LOWER($1)
      `,
      [code],
    );
    return result.rows[0]
      ? ({
          id: result.rows[0].id,
          code: result.rows[0].code,
          model: result.rows[0].model,
          airport: result.rows[0].airport_name,
          status: result.rows[0].status,
        } satisfies DroneSummary)
      : null;
  }

  async findDroneById(id: string) {
    const result = await this.databaseService.query<DroneSummaryRow>(
      `
        SELECT d.id, d.code, d.model, a.name AS airport_name, d.status
        FROM drones d
        INNER JOIN airports a ON a.id = d.airport_id
        WHERE d.id = $1
      `,
      [id],
    );
    return result.rows[0]
      ? ({
          id: result.rows[0].id,
          code: result.rows[0].code,
          model: result.rows[0].model,
          airport: result.rows[0].airport_name,
          status: result.rows[0].status,
        } satisfies DroneSummary)
      : null;
  }

  async findDroneRecordById(id: string) {
    const result = await this.databaseService.query<DroneRecordRow>(
      `
        SELECT d.id, d.code, d.model, d.airport_id, a.name AS airport_name, d.status
        FROM drones d
        INNER JOIN airports a ON a.id = d.airport_id
        WHERE d.id = $1
      `,
      [id],
    );
    return result.rows[0] ?? null;
  }

  async createDrone(dto: { code: string; model: string; airportId: string; status: DroneSummary['status'] }) {
    const id = `drone-${randomUUID()}`;
    await this.databaseService.query(
      `
        INSERT INTO drones (id, code, model, airport_id, payload_id, status, serial_number, created_at, updated_at)
        VALUES ($1, $2, $3, $4, NULL, $5, NULL, NOW(), NOW())
      `,
      [id, dto.code, dto.model, dto.airportId, dto.status],
    );
    return this.findDroneById(id);
  }

  async updateDrone(id: string, dto: { code?: string; model?: string; airportId?: string; status?: DroneSummary['status'] }) {
    const existing = await this.findDroneRecordById(id);
    await this.databaseService.query(
      `
        UPDATE drones
        SET code = $2,
            model = $3,
            airport_id = $4,
            status = $5,
            updated_at = NOW()
        WHERE id = $1
      `,
      [
        id,
        dto.code ?? existing?.code ?? '',
        dto.model ?? existing?.model ?? '',
        dto.airportId ?? existing?.airport_id ?? '',
        dto.status ?? existing?.status ?? 'offline',
      ],
    );
    return this.findDroneById(id);
  }

  async removeDrone(id: string) {
    const drone = await this.findDroneById(id);
    await this.databaseService.query(`DELETE FROM drones WHERE id = $1`, [id]);
    return drone;
  }
}
