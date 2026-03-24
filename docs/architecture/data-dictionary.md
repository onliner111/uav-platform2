# 数据字典

## 说明

本文档用于说明当前版本前后端共用的核心数据对象和关键字段。

## 一、组织与权限

### DepartmentSummary

- `id`：部门唯一标识
- `name`：部门名称
- `manager`：负责人
- `userCount`：部门人数

### RoleSummary

- `id`：角色唯一标识
- `name`：角色名称
- `scope`：权限范围
- `permissions`：权限数量

### UserSummary

- `id`：用户唯一标识
- `name`：姓名
- `role`：所属角色
- `department`：所属部门
- `status`：账号状态

## 二、资源中心

### DroneSummary

- `id`：无人机唯一标识
- `code`：编号
- `model`：机型
- `airport`：所属机场
- `status`：状态

### AirportSummary

- `id`：机场唯一标识
- `name`：机场名称
- `city`：所在城市
- `pads`：机位数量

### PayloadSummary

- `id`：负载唯一标识
- `name`：负载名称
- `type`：负载类型
- `stock`：库存数量

### PilotSummary

- `id`：飞手唯一标识
- `name`：姓名
- `level`：等级
- `status`：状态

## 三、飞行任务

### RouteSummary

- `id`：航线唯一标识
- `name`：航线名称
- `shape`：航线形态
- `waypoints`：航点数

### FlightTaskSummary

- `id`：任务唯一标识
- `name`：任务名称
- `route`：关联航线
- `status`：任务状态

## 四、流程规则

### WorkflowTemplateSummary

- `id`：模板唯一标识
- `name`：模板名称
- `steps`：流程步骤数
- `timeout`：处理时限

### WorkflowRuleSummary

- `id`：规则唯一标识
- `name`：规则名称
- `target`：适用目标
- `enabled`：是否启用

### EventLevelSummary

- `id`：等级唯一标识
- `name`：等级名称
- `severity`：优先级
- `timeout`：响应时限

## 五、算法中心

### AlgorithmSummary

- `id`：算法唯一标识
- `name`：算法名称
- `version`：版本号
- `status`：算法状态

### AlgorithmRunSummary

- `id`：运行任务唯一标识
- `scenario`：应用场景
- `algorithm`：关联算法名称
- `status`：运行状态

## 六、会话与审计

### SessionPayload

- `token`：登录令牌
- `profile`：当前用户档案
- `permissions`：权限列表

### AuditLogSummary

- `id`：日志唯一标识
- `operator`：操作人
- `action`：操作内容
- `time`：操作时间

## 七、实时状态与事件

### DroneLiveState

- `droneId`：无人机唯一标识
- `droneCode`：无人机编码
- `taskId`：当前执行任务
- `online`：在线状态
- `battery`：电量
- `speed`：速度
- `heading`：朝向
- `signal`：信号强度
- `timestamp`：状态时间
- `position`：当前位置

### TelemetryTrackPoint

- `droneId`：无人机唯一标识
- `timestamp`：遥测时间
- `battery`：电量
- `speed`：速度
- `heading`：朝向
- `signal`：信号强度
- `position`：轨迹点位置

### EventReplayRecord

- `id`：事件唯一标识
- `topic`：事件主题
- `type`：事件类型
- `source`：事件来源服务
- `entityId`：关联业务实体
- `timestamp`：事件时间
- `payload`：事件载荷

## 八、媒体索引

### MediaAssetSummary

- `id`：媒体资产唯一标识
- `droneId`：来源无人机
- `taskId`：关联任务
- `alarmId`：关联告警
- `type`：媒体类型
- `bucket`：对象存储桶
- `objectKey`：对象路径
- `url`：访问地址或对象存储定位
- `capturedAt`：采集时间
- `status`：索引状态
