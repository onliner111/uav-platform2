# Stage 4 - Flight

## Goal

Implement flight tasks, route design, flight records, and media pages.

## Prototype pages

任务管理, 航线管理, 新增航线-点状, 新增航线-面状, 新增航线-环状, 一键调飞, 飞行控制台, 飞行记录, 查看-飞行记录, 查看-媒体库-图片, 查看-媒体库-视频

## API scope

Task, route, media, and control endpoints.

## Data model

FlightTask, Route, Waypoint, FlightRecord, MediaAsset.

## Task breakdown

- Route editor and map abstractions
- Task lifecycle and command actions
- Flight record detail and media browsing

## Test checklist

- Route and task workflows
- Media listing and detail flows

## Definition of done

The flight domain supports core mission planning and record review.

## Current risks

Map drawing details and real command dispatch remain provider-backed.

