import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { DroneLiveState } from '@uav/shared';
import { createClient, type RedisClientType } from 'redis';

const DRONE_STATE_HASH_KEY = 'uav:realtime:drone-states';

@Injectable()
export class HotStateService implements OnModuleDestroy {
  private readonly logger = new Logger(HotStateService.name);
  private readonly driver: string;
  private readonly host: string;
  private readonly port: number;
  private readonly password?: string;
  private client?: RedisClientType;

  constructor(private readonly configService: ConfigService) {
    this.driver = this.configService.get<string>('HOT_STATE_DRIVER') ?? 'disabled';
    this.host = this.configService.get<string>('REDIS_HOST') ?? '127.0.0.1';
    this.port = Number(this.configService.get<string>('REDIS_PORT') ?? 6379);
    this.password = this.configService.get<string>('REDIS_PASSWORD') ?? undefined;
  }

  isRedisEnabled() {
    return this.driver === 'redis';
  }

  async listDroneStates() {
    if (!this.isRedisEnabled()) {
      return [];
    }

    const client = await this.getClient();
    const entries = await client.hVals(DRONE_STATE_HASH_KEY);
    return entries
      .map((entry) => this.parseState(entry))
      .filter((entry): entry is DroneLiveState => Boolean(entry))
      .sort((left, right) => Date.parse(right.timestamp) - Date.parse(left.timestamp));
  }

  async findDroneState(droneId: string) {
    if (!this.isRedisEnabled()) {
      return null;
    }

    const client = await this.getClient();
    const entry = await client.hGet(DRONE_STATE_HASH_KEY, droneId);
    return entry ? this.parseState(entry) : null;
  }

  async upsertDroneState(state: DroneLiveState) {
    if (!this.isRedisEnabled()) {
      return;
    }

    const client = await this.getClient();
    await client.hSet(DRONE_STATE_HASH_KEY, state.droneId, JSON.stringify(state));
  }

  async clearDroneStates() {
    if (!this.isRedisEnabled()) {
      return;
    }

    const client = await this.getClient();
    await client.del(DRONE_STATE_HASH_KEY);
  }

  async onModuleDestroy() {
    if (this.client?.isOpen) {
      await this.client.quit();
    }
  }

  private async getClient() {
    if (!this.client) {
      const passwordSegment = this.password ? `:${encodeURIComponent(this.password)}@` : '';
      this.client = createClient({
        url: `redis://${passwordSegment}${this.host}:${this.port}`,
        socket: {
          reconnectStrategy: (retries) => Math.min(retries * 100, 3000),
        },
      });
      this.client.on('error', (error) => {
        this.logger.warn(`Redis hot-state error: ${error.message}`);
      });
    }

    if (!this.client.isOpen) {
      await this.client.connect();
    }

    return this.client;
  }

  private parseState(payload: string) {
    try {
      return JSON.parse(payload) as DroneLiveState;
    } catch {
      return null;
    }
  }
}
