import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool, type PoolClient, type QueryResultRow } from 'pg';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly driver: string;
  private readonly connectionString?: string;
  private pool?: Pool;

  constructor(private readonly configService: ConfigService) {
    this.driver = this.configService.get<string>('PERSISTENCE_DRIVER') ?? 'app-store';
    this.connectionString =
      this.configService.get<string>('DATABASE_URL') ??
      this.configService.get<string>('POSTGRES_URL') ??
      undefined;
  }

  isPostgresEnabled() {
    return this.driver === 'postgres' && Boolean(this.connectionString);
  }

  async query<TResult extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []) {
    const pool = this.getPool();
    return pool.query<TResult>(text, params);
  }

  async withTransaction<T>(callback: (client: PoolClient) => Promise<T>) {
    const pool = this.getPool();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async onModuleDestroy() {
    if (this.pool) {
      const pool = this.pool;
      this.pool = undefined;
      await pool.end();
    }
  }

  private getPool() {
    if (!this.isPostgresEnabled()) {
      throw new Error('PostgreSQL driver is not enabled. Set PERSISTENCE_DRIVER=postgres and DATABASE_URL.');
    }

    if (!this.pool) {
      this.pool = new Pool({
        connectionString: this.connectionString,
      });
    }

    return this.pool;
  }
}
