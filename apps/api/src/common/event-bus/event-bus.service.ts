import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { EventReplayRecord, EventReplayTopic } from '@uav/shared';
import { Kafka, Partitioners, type Producer } from 'kafkajs';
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
export class EventBusService implements OnModuleDestroy {
  private readonly driver: string;
  private readonly brokers: string[];
  private readonly topic: string;
  private kafka?: Kafka;
  private producer?: Producer;

  constructor(
    private readonly appStoreService: AppStoreService,
    private readonly configService: ConfigService,
  ) {
    this.driver = this.configService.get<string>('EVENT_BUS_DRIVER') ?? 'database';
    this.brokers = (this.configService.get<string>('EVENT_BUS_BROKERS') ?? 'redpanda:9092')
      .split(',')
      .map((broker) => broker.trim())
      .filter(Boolean);
    this.topic = this.configService.get<string>('EVENT_BUS_TOPIC') ?? 'uav.platform.events';
  }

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
    if (this.driver === 'redpanda') {
      const producer = await this.getProducer();
      await producer.send({
        topic: this.topic,
        messages: [
          {
            key: record.entityId ?? record.id,
            value: JSON.stringify(record),
          },
        ],
      });
    }

    return record;
  }

  async onModuleDestroy() {
    if (this.producer) {
      await this.producer.disconnect();
    }
  }

  private async getProducer() {
    if (!this.producer) {
      this.kafka = new Kafka({
        clientId: 'uav-platform-api',
        brokers: this.brokers,
      });
      this.producer = this.kafka.producer({
        createPartitioner: Partitioners.LegacyPartitioner,
      });
      await this.producer.connect();
    }

    return this.producer;
  }
}
