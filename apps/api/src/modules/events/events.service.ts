import { Injectable } from '@nestjs/common';
import type { EventReplayTopic } from '@uav/shared';
import { AppStoreService } from '../../common/persistence/app-store.service';
import { DatabaseService } from '../../database/database.service';
import { RealtimeAuditRepository } from '../../database/repositories/realtime-audit.repository';

@Injectable()
export class EventsService {
  constructor(
    private readonly appStoreService: AppStoreService,
    private readonly databaseService: DatabaseService,
    private readonly realtimeAuditRepository: RealtimeAuditRepository,
  ) {}

  async getReplay(topic?: EventReplayTopic, entityId?: string, limit = 100) {
    if (this.databaseService.isPostgresEnabled()) {
      return this.realtimeAuditRepository.listReplay(topic, entityId, limit);
    }

    const items = (await this.appStoreService.read()).eventReplay;
    return items
      .filter((item) => (!topic || item.topic === topic) && (!entityId || item.entityId === entityId))
      .slice(0, Math.max(1, Math.min(limit, 1000)));
  }
}
