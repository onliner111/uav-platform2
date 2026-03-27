CREATE EXTENSION IF NOT EXISTS timescaledb CASCADE;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'telemetry_track_points'::regclass
      AND conname = 'telemetry_track_points_pkey'
      AND pg_get_constraintdef(oid) = 'PRIMARY KEY (reported_at, id)'
  ) THEN
    ALTER TABLE telemetry_track_points DROP CONSTRAINT IF EXISTS telemetry_track_points_pkey;
    ALTER TABLE telemetry_track_points
      ADD CONSTRAINT telemetry_track_points_pkey PRIMARY KEY (reported_at, id);
  END IF;
END $$;
