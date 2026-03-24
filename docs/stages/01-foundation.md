# Stage 1 - Foundation

## Goal

Set up the containerized engineering baseline, front-end shell, API shell, and resumable project tracking.

## Prototype pages

登录, 框架, 首页

## API scope

Health, auth session, navigation, system summary, resource overview, flight overview.

## Data model

UserProfile, NavigationItem, SummaryMetric, ResourceSnapshot, FlightSnapshot.

## Task breakdown

- Build Docker-first workspace
- Create Vue app shell and NestJS shell
- Add mock domain endpoints and shared types
- Establish docs and status tracking

## Test checklist

- `pnpm --filter @uav/api test`
- `pnpm --filter @uav/web test --run`
- `pnpm --filter @uav/web build`
- `docker compose config`

## Definition of done

Developers can start the stack with Docker, browse the shell UI, and query the API foundation endpoints.

## Current risks

Database persistence is not yet wired into domain modules.

