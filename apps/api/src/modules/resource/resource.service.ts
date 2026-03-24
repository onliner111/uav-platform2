import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { AirportSummary, DroneSummary, PayloadSummary, PilotSummary } from '@uav/shared';
import { AppStoreService } from '../../common/persistence/app-store.service';
import { DatabaseService } from '../../database/database.service';
import { ResourceRepository } from '../../database/repositories/resource.repository';
import type { CreateAirportDto, UpdateAirportDto } from './dto/airport.dto';
import type { CreateDroneDto, UpdateDroneDto } from './dto/drone.dto';
import type { CreatePayloadDto, UpdatePayloadDto } from './dto/payload.dto';
import type { CreatePilotDto, UpdatePilotDto } from './dto/pilot.dto';

@Injectable()
export class ResourceService {
  constructor(
    private readonly appStoreService: AppStoreService,
    private readonly databaseService: DatabaseService,
    private readonly resourceRepository: ResourceRepository,
  ) {}

  private ensureUniqueLabel(values: Array<{ id: string; value: string }>, nextValue: string, entity: string, existingId?: string) {
    const normalized = nextValue.trim().toLowerCase();
    if (values.some((item) => item.id !== existingId && item.value.trim().toLowerCase() === normalized)) {
      throw new ConflictException(`${entity} ${nextValue} already exists`);
    }
  }

  async getOverview() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.resourceRepository.getOverview();
    }
    const state = await this.appStoreService.read();
    return {
      drones: state.drones.length,
      airports: state.airports.length,
      payloads: state.payloads.length,
      pilots: state.pilots.length,
    };
  }

  async getDrones() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.resourceRepository.listDrones();
    }
    return (await this.appStoreService.read()).drones;
  }

  async createDrone(dto: CreateDroneDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const existing = await this.resourceRepository.findDroneByCode(dto.code);
      this.ensureUniqueLabel(existing ? [{ id: existing.id, value: existing.code }] : [], dto.code, 'Drone code');

      const airport = await this.resourceRepository.findAirportByName(dto.airport);
      if (!airport) {
        throw new ConflictException(`Airport ${dto.airport} does not exist`);
      }

      return this.resourceRepository.createDrone({
        code: dto.code,
        model: dto.model,
        airportId: airport.id,
        status: dto.status,
      });
    }

    const state = await this.appStoreService.read();
    this.ensureUniqueLabel(
      state.drones.map((item) => ({ id: item.id, value: item.code })),
      dto.code,
      'Drone code',
    );
    if (!state.airports.some((item) => item.name === dto.airport)) {
      throw new ConflictException(`Airport ${dto.airport} does not exist`);
    }
    const drone: DroneSummary = { id: `drone-${Date.now()}`, ...dto };
    state.drones.unshift(drone);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `创建无人机 ${drone.code}`);
    return drone;
  }

  async updateDrone(id: string, dto: UpdateDroneDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const drone = await this.resourceRepository.findDroneById(id);
      if (!drone) {
        throw new NotFoundException(`Drone ${id} not found`);
      }

      if (dto.code && dto.code !== drone.code) {
        const existing = await this.resourceRepository.findDroneByCode(dto.code);
        this.ensureUniqueLabel(existing ? [{ id: existing.id, value: existing.code }] : [], dto.code, 'Drone code', id);
      }

      let airportId: string | undefined;
      if (dto.airport) {
        const airport = await this.resourceRepository.findAirportByName(dto.airport);
        if (!airport) {
          throw new ConflictException(`Airport ${dto.airport} does not exist`);
        }
        airportId = airport.id;
      }

      return this.resourceRepository.updateDrone(id, {
        code: dto.code,
        model: dto.model,
        airportId,
        status: dto.status,
      });
    }

    const state = await this.appStoreService.read();
    const drone = state.drones.find((item) => item.id === id);
    if (!drone) {
      throw new NotFoundException(`Drone ${id} not found`);
    }

    if (dto.code && dto.code !== drone.code) {
      this.ensureUniqueLabel(
        state.drones.map((item) => ({ id: item.id, value: item.code })),
        dto.code,
        'Drone code',
        id,
      );
    }
    if (dto.airport && !state.airports.some((item) => item.name === dto.airport)) {
      throw new ConflictException(`Airport ${dto.airport} does not exist`);
    }

    Object.assign(drone, dto);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `更新无人机 ${drone.code}`);
    return drone;
  }

  async removeDrone(id: string) {
    if (this.databaseService.isPostgresEnabled()) {
      const drone = await this.resourceRepository.findDroneById(id);
      if (!drone) {
        throw new NotFoundException(`Drone ${id} not found`);
      }
      return this.resourceRepository.removeDrone(id);
    }

    const state = await this.appStoreService.read();
    const index = state.drones.findIndex((item) => item.id === id);
    if (index < 0) {
      throw new NotFoundException(`Drone ${id} not found`);
    }

    const [removed] = state.drones.splice(index, 1);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `删除无人机 ${removed.code}`);
    return removed;
  }

  async getAirports() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.resourceRepository.listAirports();
    }
    return (await this.appStoreService.read()).airports;
  }

  async createAirport(dto: CreateAirportDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const existing = await this.resourceRepository.findAirportByName(dto.name);
      this.ensureUniqueLabel(existing ? [{ id: existing.id, value: existing.name }] : [], dto.name, 'Airport');
      return this.resourceRepository.createAirport(dto);
    }

    const state = await this.appStoreService.read();
    this.ensureUniqueLabel(
      state.airports.map((item) => ({ id: item.id, value: item.name })),
      dto.name,
      'Airport',
    );
    const airport: AirportSummary = { id: `airport-${Date.now()}`, ...dto };
    state.airports.unshift(airport);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `创建机场 ${airport.name}`);
    return airport;
  }

  async updateAirport(id: string, dto: UpdateAirportDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const airport = await this.resourceRepository.findAirportById(id);
      if (!airport) {
        throw new NotFoundException(`Airport ${id} not found`);
      }

      if (dto.name && dto.name !== airport.name) {
        const existing = await this.resourceRepository.findAirportByName(dto.name);
        this.ensureUniqueLabel(existing ? [{ id: existing.id, value: existing.name }] : [], dto.name, 'Airport', id);
      }

      return this.resourceRepository.updateAirport(id, dto);
    }

    const state = await this.appStoreService.read();
    const airport = state.airports.find((item) => item.id === id);
    if (!airport) {
      throw new NotFoundException(`Airport ${id} not found`);
    }

    if (dto.name && dto.name !== airport.name) {
      this.ensureUniqueLabel(
        state.airports.map((item) => ({ id: item.id, value: item.name })),
        dto.name,
        'Airport',
        id,
      );
    }

    const previousName = airport.name;
    Object.assign(airport, dto);
    if (dto.name && dto.name !== previousName) {
      state.drones
        .filter((drone) => drone.airport === previousName)
        .forEach((drone) => {
          drone.airport = dto.name!;
        });
    }
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `更新机场 ${airport.name}`);
    return airport;
  }

  async removeAirport(id: string) {
    if (this.databaseService.isPostgresEnabled()) {
      const airport = await this.resourceRepository.findAirportById(id);
      if (!airport) {
        throw new NotFoundException(`Airport ${id} not found`);
      }

      const linkedDrones = await this.resourceRepository.countDronesByAirportId(id);
      if (linkedDrones > 0) {
        throw new ConflictException(`Airport ${airport.name} still has ${linkedDrones} drone(s) assigned`);
      }

      return this.resourceRepository.removeAirport(id);
    }

    const state = await this.appStoreService.read();
    const index = state.airports.findIndex((item) => item.id === id);
    if (index < 0) {
      throw new NotFoundException(`Airport ${id} not found`);
    }

    const removed = state.airports[index];
    const linkedDrones = state.drones.filter((drone) => drone.airport === removed.name);
    if (linkedDrones.length > 0) {
      throw new ConflictException(`Airport ${removed.name} still has ${linkedDrones.length} drone(s) assigned`);
    }

    state.airports.splice(index, 1);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `删除机场 ${removed.name}`);
    return removed;
  }

  async getPayloads() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.resourceRepository.listPayloads();
    }
    return (await this.appStoreService.read()).payloads;
  }

  async createPayload(dto: CreatePayloadDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const existing = await this.resourceRepository.findPayloadByName(dto.name);
      this.ensureUniqueLabel(existing ? [{ id: existing.id, value: existing.name }] : [], dto.name, 'Payload');
      return this.resourceRepository.createPayload(dto);
    }

    const state = await this.appStoreService.read();
    this.ensureUniqueLabel(
      state.payloads.map((item) => ({ id: item.id, value: item.name })),
      dto.name,
      'Payload',
    );
    const payload: PayloadSummary = { id: `payload-${Date.now()}`, ...dto };
    state.payloads.unshift(payload);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `创建负载 ${payload.name}`);
    return payload;
  }

  async updatePayload(id: string, dto: UpdatePayloadDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const payload = await this.resourceRepository.findPayloadById(id);
      if (!payload) {
        throw new NotFoundException(`Payload ${id} not found`);
      }

      if (dto.name && dto.name !== payload.name) {
        const existing = await this.resourceRepository.findPayloadByName(dto.name);
        this.ensureUniqueLabel(existing ? [{ id: existing.id, value: existing.name }] : [], dto.name, 'Payload', id);
      }

      return this.resourceRepository.updatePayload(id, dto);
    }

    const state = await this.appStoreService.read();
    const payload = state.payloads.find((item) => item.id === id);
    if (!payload) {
      throw new NotFoundException(`Payload ${id} not found`);
    }

    if (dto.name && dto.name !== payload.name) {
      this.ensureUniqueLabel(
        state.payloads.map((item) => ({ id: item.id, value: item.name })),
        dto.name,
        'Payload',
        id,
      );
    }

    Object.assign(payload, dto);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `更新负载 ${payload.name}`);
    return payload;
  }

  async removePayload(id: string) {
    if (this.databaseService.isPostgresEnabled()) {
      const payload = await this.resourceRepository.findPayloadById(id);
      if (!payload) {
        throw new NotFoundException(`Payload ${id} not found`);
      }
      return this.resourceRepository.removePayload(id);
    }

    const state = await this.appStoreService.read();
    const index = state.payloads.findIndex((item) => item.id === id);
    if (index < 0) {
      throw new NotFoundException(`Payload ${id} not found`);
    }

    const [removed] = state.payloads.splice(index, 1);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `删除负载 ${removed.name}`);
    return removed;
  }

  async getPilots() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.resourceRepository.listPilots();
    }
    return (await this.appStoreService.read()).pilots;
  }

  async createPilot(dto: CreatePilotDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const existing = await this.resourceRepository.findPilotByName(dto.name);
      this.ensureUniqueLabel(existing ? [{ id: existing.id, value: existing.name }] : [], dto.name, 'Pilot');
      return this.resourceRepository.createPilot(dto);
    }

    const state = await this.appStoreService.read();
    this.ensureUniqueLabel(
      state.pilots.map((item) => ({ id: item.id, value: item.name })),
      dto.name,
      'Pilot',
    );
    const pilot: PilotSummary = { id: `pilot-${Date.now()}`, ...dto };
    state.pilots.unshift(pilot);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `创建飞手 ${pilot.name}`);
    return pilot;
  }

  async updatePilot(id: string, dto: UpdatePilotDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const pilot = await this.resourceRepository.findPilotById(id);
      if (!pilot) {
        throw new NotFoundException(`Pilot ${id} not found`);
      }

      if (dto.name && dto.name !== pilot.name) {
        const existing = await this.resourceRepository.findPilotByName(dto.name);
        this.ensureUniqueLabel(existing ? [{ id: existing.id, value: existing.name }] : [], dto.name, 'Pilot', id);
      }

      return this.resourceRepository.updatePilot(id, dto);
    }

    const state = await this.appStoreService.read();
    const pilot = state.pilots.find((item) => item.id === id);
    if (!pilot) {
      throw new NotFoundException(`Pilot ${id} not found`);
    }

    if (dto.name && dto.name !== pilot.name) {
      this.ensureUniqueLabel(
        state.pilots.map((item) => ({ id: item.id, value: item.name })),
        dto.name,
        'Pilot',
        id,
      );
    }

    Object.assign(pilot, dto);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `更新飞手 ${pilot.name}`);
    return pilot;
  }

  async removePilot(id: string) {
    if (this.databaseService.isPostgresEnabled()) {
      const pilot = await this.resourceRepository.findPilotById(id);
      if (!pilot) {
        throw new NotFoundException(`Pilot ${id} not found`);
      }
      return this.resourceRepository.removePilot(id);
    }

    const state = await this.appStoreService.read();
    const index = state.pilots.findIndex((item) => item.id === id);
    if (index < 0) {
      throw new NotFoundException(`Pilot ${id} not found`);
    }

    const [removed] = state.pilots.splice(index, 1);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `删除飞手 ${removed.name}`);
    return removed;
  }
}
