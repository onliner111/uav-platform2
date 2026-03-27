import { Injectable, NotFoundException } from '@nestjs/common';
import { AppStoreService } from '../../common/persistence/app-store.service';
import { HotStateService } from '../../common/hot-state/hot-state.service';
import { DatabaseService } from '../../database/database.service';
import { RealtimeAuditRepository } from '../../database/repositories/realtime-audit.repository';

@Injectable()
export class RealtimeService {
  constructor(
    private readonly appStoreService: AppStoreService,
    private readonly hotStateService: HotStateService,
    private readonly databaseService: DatabaseService,
    private readonly realtimeAuditRepository: RealtimeAuditRepository,
  ) {}

  async getDroneStates() {
    if (this.hotStateService.isRedisEnabled()) {
      const cachedStates = await this.hotStateService.listDroneStates();
      if (cachedStates.length > 0) {
        return cachedStates;
      }
    }

    if (this.databaseService.isPostgresEnabled()) {
      const states = await this.realtimeAuditRepository.listDroneStates();
      await Promise.all(states.map((state) => this.hotStateService.upsertDroneState(state)));
      return states;
    }

    const states = (await this.appStoreService.read()).droneLiveStates;
    await Promise.all(states.map((state) => this.hotStateService.upsertDroneState(state)));
    return states;
  }

  async getDroneState(droneId: string) {
    if (this.hotStateService.isRedisEnabled()) {
      const cachedState = await this.hotStateService.findDroneState(droneId);
      if (cachedState) {
        return cachedState;
      }
    }

    if (this.databaseService.isPostgresEnabled()) {
      const state = await this.realtimeAuditRepository.findDroneState(droneId);
      if (!state) {
        throw new NotFoundException(`Drone ${droneId} not found in realtime state`);
      }
      await this.hotStateService.upsertDroneState(state);
      return state;
    }

    const state = (await this.appStoreService.read()).droneLiveStates.find((item) => item.droneId === droneId);
    if (!state) {
      throw new NotFoundException(`Drone ${droneId} not found in realtime state`);
    }
    await this.hotStateService.upsertDroneState(state);
    return state;
  }

  async getTelemetryHistory(droneId?: string, limit = 100) {
    if (this.databaseService.isPostgresEnabled()) {
      return this.realtimeAuditRepository.listTelemetryHistory(droneId, limit);
    }

    const history = (await this.appStoreService.read()).telemetryHistory;
    return history.filter((item) => !droneId || item.droneId === droneId).slice(0, Math.max(1, Math.min(limit, 1000)));
  }
}
