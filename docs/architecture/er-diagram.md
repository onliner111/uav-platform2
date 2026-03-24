# 项目 ER 图

## 说明

- 本文档用于统一项目当前阶段的实体关系理解，作为前后端、接口设计、数据库建模和业务规则讨论的共同基线。
- 当前 ER 图描述的是 **业务逻辑模型**，不是最终数据库物理表结构；字段命名、索引、分表和事件总线实现可在落库阶段继续细化。
- 实体关系按两层组织：
  - 控制面：权限、资源、任务、告警、工单、规则、算法
  - 数据面：无人机实时状态、遥测轨迹、媒体索引、事件回放

## 核心实体关系

```mermaid
erDiagram
    Department ||--o{ User : contains
    Role ||--o{ User : grants
    Role ||--o{ Menu : authorizes

    Airport ||--o{ Drone : hosts
    Drone ||--o{ MediaAsset : captures
    Pilot ||--o{ FlightTask : executes
    Payload ||--o{ Drone : equips

    Route ||--o{ FlightTask : schedules
    Drone ||--o{ FlightTask : assigned_to
    Airport ||--o{ FlightTask : departs_from
    FlightTask ||--o{ FlightRecord : produces
    FlightTask ||--o{ AlarmEvent : triggers

    EventLevel ||--o{ AlarmEvent : classifies
    WorkflowRule ||--o{ AlarmEvent : matches
    WorkflowTemplate ||--o{ WorkOrder : drives
    AlarmEvent ||--o| WorkOrder : escalates_to
    User ||--o{ WorkOrder : handles
    FlightTask ||--o{ WorkOrder : relates_to

    Algorithm ||--o{ AlgorithmRun : launches
    FlightTask ||--o{ AlgorithmRun : analyzes
    Drone ||--o{ AlgorithmRun : sources
    AlgorithmRun ||--o{ AlarmEvent : raises
    AlgorithmRun ||--o{ MediaAsset : consumes

    Drone ||--o| DroneLiveState : has_latest
    Drone ||--o{ TelemetryTrackPoint : emits
    FlightTask ||--o{ TelemetryTrackPoint : traces

    FlightTask ||--o{ MediaAsset : outputs
    AlarmEvent ||--o{ MediaAsset : attaches
    Drone ||--o{ EventReplayRecord : emits
    FlightTask ||--o{ EventReplayRecord : logs
    AlarmEvent ||--o{ EventReplayRecord : logs
    WorkOrder ||--o{ EventReplayRecord : logs
    AlgorithmRun ||--o{ EventReplayRecord : logs

    Department {
      string id PK
      string name
      string manager
    }
    Role {
      string id PK
      string name
      string scope
    }
    User {
      string id PK
      string name
      string departmentId FK
      string roleId FK
      string status
    }
    Menu {
      string id PK
      string name
      string permissionKey
    }
    Airport {
      string id PK
      string name
      string city
      int pads
    }
    Drone {
      string id PK
      string code
      string model
      string airportId FK
      string payloadId FK
      string status
    }
    Payload {
      string id PK
      string name
      string type
      int stock
    }
    Pilot {
      string id PK
      string name
      string level
      string status
    }
    Route {
      string id PK
      string name
      string shape
      int waypoints
    }
    FlightTask {
      string id PK
      string name
      string routeId FK
      string droneId FK
      string airportId FK
      string pilotId FK
      string status
    }
    FlightRecord {
      string id PK
      string taskId FK
      string startedAt
      string endedAt
      string result
    }
    AlarmEvent {
      string id PK
      string taskId FK
      string droneId FK
      string eventLevelId FK
      string workflowRuleId FK
      string status
    }
    WorkOrder {
      string id PK
      string alarmId FK
      string taskId FK
      string templateId FK
      string assigneeUserId FK
      string status
    }
    WorkflowTemplate {
      string id PK
      string name
      int steps
      string timeout
    }
    WorkflowRule {
      string id PK
      string name
      string target
      boolean enabled
    }
    EventLevel {
      string id PK
      string name
      int severity
      string timeout
    }
    Algorithm {
      string id PK
      string name
      string version
      string status
    }
    AlgorithmRun {
      string id PK
      string algorithmId FK
      string taskId FK
      string droneId FK
      string status
    }
    DroneLiveState {
      string droneId PK
      string taskId FK
      boolean online
      int battery
      int signal
    }
    TelemetryTrackPoint {
      string id PK
      string droneId FK
      string taskId FK
      string timestamp
      decimal longitude
      decimal latitude
    }
    MediaAsset {
      string id PK
      string droneId FK
      string taskId FK
      string alarmId FK
      string type
      string objectKey
      string status
    }
    EventReplayRecord {
      string id PK
      string topic
      string source
      string entityId
      string timestamp
    }
```

## 关系理解说明

### 1. 权限与组织

- `Department -> User`：部门下挂用户。
- `Role -> User`：用户归属角色，角色决定菜单和操作权限。
- `Role -> Menu`：当前版本可先按角色与菜单授权映射实现，后续再细化到资源级权限。

### 2. 资源与任务

- `Airport -> Drone`：机场管理无人机驻场关系。
- `Payload -> Drone`：负载可被无人机挂载；后续如一机多挂载，可扩成中间表。
- `Pilot -> FlightTask`：飞手参与任务执行。
- `Route -> FlightTask`：航线是任务执行模板。
- `Drone/Airport/Pilot -> FlightTask`：任务派发时必须具备这些资源约束。

### 3. 告警与工单

- `FlightTask -> AlarmEvent`：任务运行过程中可产生多条告警。
- `AlarmEvent -> WorkOrder`：告警升级后进入工单闭环。
- `WorkflowTemplate/WorkflowRule/EventLevel`：共同影响告警是否升级、工单 SLA 和处理链路。

### 4. 算法与媒体

- `Algorithm -> AlgorithmRun`：算法运行实例来自算法仓库。
- `AlgorithmRun -> AlarmEvent`：算法识别结果可生成告警。
- `FlightTask/AlarmEvent -> MediaAsset`：媒体既可来自任务，也可和告警关联。

### 5. 实时与回放

- `Drone -> DroneLiveState`：实时状态表只保留无人机当前最新状态。
- `Drone/FlightTask -> TelemetryTrackPoint`：轨迹点按时间持续追加。
- `EventReplayRecord`：不是核心业务主表，而是事件追溯索引，用于还原遥测、任务、告警、工单和算法过程。

## 建模约束建议

- 当前先把 `Payload -> Drone` 视为一对多简化模型；若后续存在一架无人机多挂载、挂载热切换，再改成 `drone_payload_bindings` 中间表。
- 当前先把 `Role -> Menu` 视为主要授权关系；若后续需要字段级、部门级数据权限，再引入更细粒度策略表。
- `DroneLiveState` 属于热点状态，不建议直接作为高频审计主库；其历史变化应通过 `TelemetryTrackPoint` 和 `EventReplayRecord` 保存。
- `EventReplayRecord.entityId` 当前允许指向多种实体，后续若回放规模变大，可按主题分表或引入事件总线持久化存储。

## 使用方式

- 讨论接口时，以本文档作为实体关系基准。
- 设计 PostgreSQL/TimescaleDB 表结构时，以本文档为逻辑模型，再补字段约束、唯一索引和审计字段。
- 设计页面和交互时，先确认页面操作对应到哪一个实体、哪一种关系、哪一个状态变更。
