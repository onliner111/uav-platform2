SELECT create_hypertable(
  relation => 'telemetry_track_points'::regclass,
  time_column_name => 'reported_at'::name,
  if_not_exists => TRUE,
  migrate_data => TRUE
);
