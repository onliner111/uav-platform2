# Providers

Provider abstractions for scale-out integration points live here.

## Current direction

- `DroneProvider`: device registration, heartbeat, telemetry uplink, command downlink
- `AlgorithmProvider`: run submission, callback/result ingestion
- `ObjectStorageProvider`: media upload, metadata indexing, archive lifecycle
- `SmsProvider` / `CaptchaProvider`: user-facing verification flows

## Current release policy

- This release keeps these providers in platform-internal mock mode
- API contracts and event shapes should already align to future real integrations
- Real third-party integration tasks must be tracked as explicit follow-up work, not hidden assumptions
