import { Injectable } from '@nestjs/common';
import type { AlgorithmResultEvent, DroneHeartbeatEvent, DroneTelemetryEvent, TelemetryTrackPoint } from '@uav/shared';
import { EventBusService } from '../../common/event-bus/event-bus.service';
import { AppStoreService } from '../../common/persistence/app-store.service';
import { IngestAlgorithmResultDto, IngestHeartbeatDto, IngestTelemetryDto } from './dto/ingest.dto';

@Injectable()
export class IngestService {
  constructor(
    private readonly appStoreService: AppStoreService,
    private readonly eventBusService: EventBusService,
  ) {}

  async ingestHeartbeat(dto: IngestHeartbeatDto) {
    const event: DroneHeartbeatEvent = {
      droneId: dto.droneId,
      droneCode: dto.droneCode,
      timestamp: dto.timestamp,
      online: dto.online,
      airport: dto.airport ?? null,
    };
    const liveState = await this.appStoreService.upsertDroneLiveState(event);
    const replay = await this.eventBusService.publish({
      topic: 'drone.heartbeat',
      type: dto.online ? 'drone.online' : 'drone.offline',
      source: 'device-ingest',
      entityId: dto.droneId,
      payload: event,
      timestamp: dto.timestamp,
    });
    return { liveState, replay };
  }

  async ingestTelemetry(dto: IngestTelemetryDto) {
    const event: DroneTelemetryEvent = {
      droneId: dto.droneId,
      droneCode: dto.droneCode,
      taskId: dto.taskId ?? null,
      timestamp: dto.timestamp,
      battery: dto.battery,
      speed: dto.speed,
      heading: dto.heading,
      signal: dto.signal,
      position: dto.position,
    };
    const trackPoint: TelemetryTrackPoint = {
      droneId: event.droneId,
      timestamp: event.timestamp,
      battery: event.battery,
      speed: event.speed,
      heading: event.heading,
      signal: event.signal,
      position: event.position,
    };
    const liveState = await this.appStoreService.upsertDroneLiveState(event);
    await this.appStoreService.appendTelemetryPoint({
      ...trackPoint,
      taskId: event.taskId ?? null,
    });
    const replay = await this.eventBusService.publish({
      topic: 'drone.telemetry',
      type: 'drone.telemetry.received',
      source: 'device-ingest',
      entityId: dto.droneId,
      payload: event,
      timestamp: dto.timestamp,
    });
    return { liveState, replay };
  }

  async ingestAlgorithmResult(dto: IngestAlgorithmResultDto) {
    const event: AlgorithmResultEvent = {
      runId: dto.runId,
      algorithm: dto.algorithm,
      scenario: dto.scenario,
      status: dto.status,
      result: dto.result,
      timestamp: dto.timestamp,
    };
    const replay = await this.eventBusService.publish({
      topic: 'algorithm.result',
      type: 'algorithm.result.received',
      source: 'algorithm-provider',
      entityId: dto.runId,
      payload: event,
      timestamp: dto.timestamp,
    });
    return { accepted: true, replay };
  }
}
