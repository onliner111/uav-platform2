import { config } from 'dotenv';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Pool } from 'pg';

config();

async function main() {
  const driver = process.env.PERSISTENCE_DRIVER ?? 'app-store';
  const connectionString = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;

  if (driver !== 'postgres' || !connectionString) {
    console.log('Skip migrations: PostgreSQL driver is not enabled.');
    return;
  }

  const pool = new Pool({ connectionString });
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    for (const file of [
      '001_batch1_identity.sql',
      '002_batch2_resource.sql',
      '003_batch3_route_task.sql',
      '004_batch4_alarm_workflow.sql',
      '005_batch5_algorithm_media.sql',
      '006_batch6_realtime_audit.sql',
      '007_arch_p2_scale_out.sql',
      '008_arch_p2_timescale_hypertable.sql',
    ]) {
      const sql = await readFile(join(__dirname, 'migrations', file), 'utf8');
      await client.query(sql);
      console.log(`Applied migration: ${file}`);
    }

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
