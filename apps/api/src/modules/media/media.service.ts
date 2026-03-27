import { ConflictException, Injectable } from '@nestjs/common';
import type { MediaAssetSummary, MediaIngestedEvent } from '@uav/shared';
import { EventBusService } from '../../common/event-bus/event-bus.service';
import { AppStoreService } from '../../common/persistence/app-store.service';
import { DatabaseService } from '../../database/database.service';
import { AlgorithmMediaRepository } from '../../database/repositories/algorithm-media.repository';
import { CreateMediaAssetDto } from './dto/media.dto';

@Injectable()
export class MediaService {
  constructor(
    private readonly appStoreService: AppStoreService,
    private readonly eventBusService: EventBusService,
    private readonly databaseService: DatabaseService,
    private readonly algorithmMediaRepository: AlgorithmMediaRepository,
  ) {}

  async getAssets(droneId?: string, taskId?: string) {
    if (this.databaseService.isPostgresEnabled()) {
      return this.algorithmMediaRepository.listAssets(droneId, taskId);
    }

    const assets = (await this.appStoreService.read()).mediaAssets;
    return assets.filter((item) => (!droneId || item.droneId === droneId) && (!taskId || item.taskId === taskId));
  }

  async createAsset(dto: CreateMediaAssetDto) {
    let asset: MediaAssetSummary;
    if (this.databaseService.isPostgresEnabled()) {
      const existing = await this.algorithmMediaRepository.findAssetByObjectKey(dto.objectKey);
      if (existing) {
        throw new ConflictException(`Media asset ${dto.objectKey} already exists`);
      }
      if (!(await this.algorithmMediaRepository.hasDrone(dto.droneId))) {
        throw new ConflictException(`Drone ${dto.droneId} does not exist`);
      }
      if (dto.taskId && !(await this.algorithmMediaRepository.hasTask(dto.taskId))) {
        throw new ConflictException(`Task ${dto.taskId} does not exist`);
      }
      if (dto.alarmId && !(await this.algorithmMediaRepository.hasAlarm(dto.alarmId))) {
        throw new ConflictException(`Alarm ${dto.alarmId} does not exist`);
      }

      asset = (await this.algorithmMediaRepository.createAsset({
        droneId: dto.droneId,
        taskId: dto.taskId ?? null,
        alarmId: dto.alarmId ?? null,
        type: dto.type,
        bucket: dto.bucket,
        objectKey: dto.objectKey,
        url: dto.url,
        capturedAt: dto.capturedAt,
        status: dto.status ?? 'indexed',
      }))!;
    } else {
      asset = {
        id: `asset-${Date.now()}`,
        droneId: dto.droneId,
        taskId: dto.taskId ?? null,
        alarmId: dto.alarmId ?? null,
        type: dto.type,
        bucket: dto.bucket,
        objectKey: dto.objectKey,
        url: dto.url,
        capturedAt: dto.capturedAt,
        status: dto.status ?? 'indexed',
      };

      await this.appStoreService.appendMediaAsset(asset);
    }

    const event: MediaIngestedEvent = {
      assetId: asset.id,
      droneId: asset.droneId,
      taskId: asset.taskId ?? null,
      type: asset.type,
      objectKey: asset.objectKey,
      status: asset.status,
      timestamp: asset.capturedAt,
    };
    await this.eventBusService.publish({
      topic: 'media.ingested',
      type: 'media.asset.indexed',
      source: 'media-service',
      entityId: asset.id,
      payload: event,
      timestamp: asset.capturedAt,
    });

    return asset;
  }
}
