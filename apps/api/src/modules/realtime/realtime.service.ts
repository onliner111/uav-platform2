import { Injectable, NotFoundException } from '@nestjs/common';
import { AppStoreService } from '../../common/persistence/app-store.service';

@Injectable()
export class RealtimeService {
  constructor(private readonly appStoreService: AppStoreService) {}

  async getDroneStates() {
    return (await this.appStoreService.read()).droneLiveStates;
  }

  async getDroneState(droneId: string) {
    const state = (await this.appStoreService.read()).droneLiveStates.find((item) => item.droneId === droneId);
    if (!state) {
      throw new NotFoundException(`Drone ${droneId} not found in realtime state`);
    }
    return state;
  }

  async getTelemetryHistory(droneId?: string, limit = 100) {
    const history = (await this.appStoreService.read()).telemetryHistory;
    return history.filter((item) => !droneId || item.droneId === droneId).slice(0, Math.max(1, Math.min(limit, 1000)));
  }
}
