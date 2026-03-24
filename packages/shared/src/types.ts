export type NavigationItem = {
  key: string;
  label: string;
  path: string;
};

export type SummaryMetric = {
  label: string;
  value: string;
  trend: string;
};

export type UserProfile = {
  id: string;
  name: string;
  role: string;
  department: string;
};

export type RoleSummary = {
  id: string;
  name: string;
  scope: string;
  permissions: number;
};

export type DepartmentSummary = {
  id: string;
  name: string;
  manager: string;
  userCount: number;
};

export type UserSummary = {
  id: string;
  name: string;
  role: string;
  department: string;
  status: 'active' | 'locked';
};

export type AuditLogSummary = {
  id: string;
  operator: string;
  action: string;
  time: string;
};

export type SessionPayload = {
  token: string;
  profile: UserProfile;
  permissions: string[];
};

export type DroneSummary = {
  id: string;
  code: string;
  model: string;
  airport: string;
  status: 'online' | 'maintenance' | 'offline';
};

export type AirportSummary = {
  id: string;
  name: string;
  city: string;
  pads: number;
};

export type PayloadSummary = {
  id: string;
  name: string;
  type: string;
  stock: number;
};

export type PilotSummary = {
  id: string;
  name: string;
  level: string;
  status: 'on-duty' | 'training' | 'offline';
};

export type RouteSummary = {
  id: string;
  name: string;
  shape: '点状' | '面状' | '环状';
  waypoints: number;
};

export type FlightTaskSummary = {
  id: string;
  name: string;
  route: string;
  status: 'pending' | 'running' | 'completed';
};

export type WorkflowTemplateSummary = {
  id: string;
  name: string;
  steps: number;
  timeout: string;
};

export type WorkflowRuleSummary = {
  id: string;
  name: string;
  target: string;
  enabled: boolean;
};

export type EventLevelSummary = {
  id: string;
  name: string;
  severity: number;
  timeout: string;
};

export type AlgorithmSummary = {
  id: string;
  name: string;
  version: string;
  status: '已发布' | '测试中' | '停用';
};

export type AlgorithmRunSummary = {
  id: string;
  scenario: string;
  algorithm: string;
  status: '待执行' | '运行中' | '已完成';
};

export type PositionPoint = {
  longitude: number;
  latitude: number;
  altitude: number;
};

export type DroneLiveState = {
  droneId: string;
  droneCode: string;
  taskId?: string | null;
  online: boolean;
  battery: number;
  speed: number;
  heading: number;
  signal: number;
  timestamp: string;
  position: PositionPoint;
};

export type TelemetryTrackPoint = {
  droneId: string;
  timestamp: string;
  battery: number;
  speed: number;
  heading: number;
  signal: number;
  position: PositionPoint;
};

export type DroneTelemetryEvent = {
  droneId: string;
  droneCode: string;
  taskId?: string | null;
  timestamp: string;
  battery: number;
  speed: number;
  heading: number;
  signal: number;
  position: PositionPoint;
};

export type DroneHeartbeatEvent = {
  droneId: string;
  droneCode: string;
  timestamp: string;
  online: boolean;
  airport?: string | null;
};

export type TaskExecutionEvent = {
  taskId: string;
  taskName: string;
  routeName: string;
  status: 'pending' | 'running' | 'completed';
  timestamp: string;
  operator: string;
};

export type AlarmRaisedEvent = {
  alarmId: string;
  title: string;
  level: string;
  status: string;
  taskId?: string | null;
  droneId?: string | null;
  timestamp: string;
};

export type WorkOrderCreatedEvent = {
  workOrderId: string;
  title: string;
  assignee: string;
  status: '待处理' | '处理中' | '已完成';
  alarmId?: string | null;
  timestamp: string;
};

export type AlgorithmResultEvent = {
  runId: string;
  algorithm: string;
  scenario: string;
  status: '待执行' | '运行中' | '已完成';
  result: string;
  timestamp: string;
};

export type MediaAssetSummary = {
  id: string;
  droneId: string;
  taskId?: string | null;
  alarmId?: string | null;
  type: 'image' | 'video';
  bucket: string;
  objectKey: string;
  url: string;
  capturedAt: string;
  status: 'indexed' | 'processing' | 'archived';
};

export type MediaIngestedEvent = {
  assetId: string;
  droneId: string;
  taskId?: string | null;
  type: 'image' | 'video';
  objectKey: string;
  status: 'indexed' | 'processing' | 'archived';
  timestamp: string;
};

export type EventReplayTopic =
  | 'drone.telemetry'
  | 'drone.heartbeat'
  | 'task.execution'
  | 'alarm.lifecycle'
  | 'work-order.lifecycle'
  | 'algorithm.result'
  | 'media.ingested';

export type EventReplayRecord<TPayload = unknown> = {
  id: string;
  topic: EventReplayTopic;
  type: string;
  source: string;
  entityId?: string | null;
  timestamp: string;
  payload: TPayload;
};
