import { Injectable } from '@nestjs/common';
import type { EventReplayTopic } from '@uav/shared';
import { AppStoreService } from '../../common/persistence/app-store.service';

@Injectable()
export class EventsService {
  constructor(private readonly appStoreService: AppStoreService) {}

  async getReplay(topic?: EventReplayTopic, entityId?: string, limit = 100) {
    const items = (await this.appStoreService.read()).eventReplay;
    return items
      .filter((item) => (!topic || item.topic === topic) && (!entityId || item.entityId === entityId))
      .slice(0, Math.max(1, Math.min(limit, 1000)));
  }
}
