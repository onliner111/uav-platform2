import { Injectable } from '@nestjs/common';
import type { EventReplayRecord, EventReplayTopic } from '@uav/shared';
import { AppStoreService } from '../persistence/app-store.service';

type PublishOptions<TPayload> = {
  topic: EventReplayTopic;
  type: string;
  source: string;
  entityId?: string | null;
  payload: TPayload;
  timestamp?: string;
};

@Injectable()
export class EventBusService {
  constructor(private readonly appStoreService: AppStoreService) {}

  async publish<TPayload>(options: PublishOptions<TPayload>) {
    const record: EventReplayRecord<TPayload> = {
      id: `evt-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      topic: options.topic,
      type: options.type,
      source: options.source,
      entityId: options.entityId ?? null,
      timestamp: options.timestamp ?? new Date().toISOString(),
      payload: options.payload,
    };

    await this.appStoreService.appendEventReplay(record as EventReplayRecord);
    return record;
  }
}
