import { Injectable } from '@nestjs/common';
import type { MediaAssetSummary, MediaIngestedEvent } from '@uav/shared';
import { EventBusService } from '../../common/event-bus/event-bus.service';
import { AppStoreService } from '../../common/persistence/app-store.service';
import { CreateMediaAssetDto } from './dto/media.dto';

@Injectable()
export class MediaService {
  constructor(
    private readonly appStoreService: AppStoreService,
    private readonly eventBusService: EventBusService,
  ) {}

  async getAssets(droneId?: string, taskId?: string) {
    const assets = (await this.appStoreService.read()).mediaAssets;
    return assets.filter((item) => (!droneId || item.droneId === droneId) && (!taskId || item.taskId === taskId));
  }

  async createAsset(dto: CreateMediaAssetDto) {
    const asset: MediaAssetSummary = {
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
