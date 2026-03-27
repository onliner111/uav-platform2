import { Injectable, OnModuleInit, Optional } from '@nestjs/common';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import type {
  AuditLogSummary,
  AlgorithmRunSummary,
  AlgorithmSummary,
  AirportSummary,
  DepartmentSummary,
  DroneHeartbeatEvent,
  DroneLiveState,
  DroneTelemetryEvent,
  EventLevelSummary,
  EventReplayRecord,
  DroneSummary,
  FlightTaskSummary,
  MediaAssetSummary,
  MediaIngestedEvent,
  PayloadSummary,
  PilotSummary,
  RoleSummary,
  RouteSummary,
  TelemetryTrackPoint,
  UserSummary,
  WorkflowRuleSummary,
  WorkflowTemplateSummary,
} from '@uav/shared';
import { DatabaseService } from '../../database/database.service';
import { RealtimeAuditRepository } from '../../database/repositories/realtime-audit.repository';
import { HotStateService } from '../hot-state/hot-state.service';

type AlarmRecord = { id: string; title: string; level: string; status: string };
type WorkOrderRecord = {
  id: string;
  title: string;
  assignee: string;
  status: '待处理' | '处理中' | '已完成';
  alarmId?: string;
  eventLevelName?: string | null;
  timeout?: string | null;
  workflowTemplateName?: string | null;
  workflowRuleName?: string | null;
};

export type AppStoreState = {
  departments: DepartmentSummary[];
  users: UserSummary[];
  roles: RoleSummary[];
  drones: DroneSummary[];
  airports: AirportSummary[];
  payloads: PayloadSummary[];
  pilots: PilotSummary[];
  routes: RouteSummary[];
  tasks: FlightTaskSummary[];
  alarms: AlarmRecord[];
  workOrders: WorkOrderRecord[];
  workflowTemplates: WorkflowTemplateSummary[];
  workflowRules: WorkflowRuleSummary[];
  eventLevels: EventLevelSummary[];
  algorithms: AlgorithmSummary[];
  algorithmRuns: AlgorithmRunSummary[];
  loginLogs: AuditLogSummary[];
  operationLogs: AuditLogSummary[];
  droneLiveStates: DroneLiveState[];
  telemetryHistory: TelemetryTrackPoint[];
  mediaAssets: MediaAssetSummary[];
  eventReplay: EventReplayRecord[];
};

const defaultState = (): AppStoreState => ({
  departments: [
    { id: 'dept-ops', name: '运控中心', manager: '陈晓峰', userCount: 12 },
    { id: 'dept-safety', name: '安全监察', manager: '刘敏', userCount: 6 },
    { id: 'dept-it', name: '平台运维', manager: '王磊', userCount: 5 },
  ],
  users: [
    { id: 'user-admin', name: '调度管理员', role: '系统管理员', department: '运控中心', status: 'active' },
    { id: 'user-ops', name: '李沐', role: '运控主管', department: '运控中心', status: 'active' },
    { id: 'user-audit', name: '张静', role: '审计专员', department: '安全监察', status: 'locked' },
  ],
  roles: [
    { id: 'role-admin', name: '系统管理员', scope: '全局', permissions: 42 },
    { id: 'role-ops', name: '运控主管', scope: '运控中心', permissions: 28 },
    { id: 'role-audit', name: '审计专员', scope: '审计组', permissions: 16 },
  ],
  drones: [
    { id: 'drone-01', code: 'UAV-1001', model: 'Matrice 350', airport: '虹桥机场', status: 'online' },
    { id: 'drone-02', code: 'UAV-1002', model: 'Mavic 3E', airport: '临港机库', status: 'maintenance' },
    { id: 'drone-03', code: 'UAV-1003', model: 'Matrice 300', airport: '浦东机场', status: 'online' },
  ],
  airports: [
    { id: 'airport-01', name: '虹桥机场', city: '上海', pads: 3 },
    { id: 'airport-02', name: '浦东机场', city: '上海', pads: 4 },
    { id: 'airport-03', name: '临港机库', city: '上海', pads: 2 },
  ],
  payloads: [
    { id: 'payload-01', name: '可见光云台', type: 'optical', stock: 6 },
    { id: 'payload-02', name: '红外热成像', type: 'thermal', stock: 4 },
    { id: 'payload-03', name: '喊话器', type: 'speaker', stock: 7 },
  ],
  pilots: [
    { id: 'pilot-01', name: '李沐', level: 'A', status: 'on-duty' },
    { id: 'pilot-02', name: '周谦', level: 'B', status: 'training' },
    { id: 'pilot-03', name: '赵晨', level: 'A', status: 'on-duty' },
  ],
  routes: [
    { id: 'route-01', name: '黄浦江-01', shape: '点状', waypoints: 12 },
    { id: 'route-02', name: '临港园区-A', shape: '面状', waypoints: 18 },
    { id: 'route-03', name: '浦东机场-B', shape: '环状', waypoints: 9 },
  ],
  tasks: [
    { id: 'task-01', name: '滨江巡检', route: '黄浦江-01', status: 'pending' },
    { id: 'task-02', name: '园区安防', route: '临港园区-A', status: 'running' },
    { id: 'task-03', name: '应急广播', route: '浦东机场-B', status: 'completed' },
  ],
  alarms: [
    { id: 'alarm-01', title: '航线偏移', level: '高', status: '待核实' },
    { id: 'alarm-02', title: '电池电量过低', level: '中', status: '已核实' },
    { id: 'alarm-03', title: '禁飞区靠近', level: '高', status: '已升级' },
  ],
  workOrders: [
    { id: 'wo-01', title: '核实航线偏移', assignee: '李沐', status: '待处理' },
    { id: 'wo-02', title: '复核电池告警', assignee: '张静', status: '处理中' },
  ],
  workflowTemplates: [
    { id: 'wf-01', name: '高等级告警处置', steps: 5, timeout: '15m' },
    { id: 'wf-02', name: '一般巡检异常', steps: 3, timeout: '30m' },
    { id: 'wf-03', name: '设备故障升级', steps: 4, timeout: '20m' },
  ],
  workflowRules: [
    { id: 'rule-01', name: '高等级 15 分钟升级', target: '高等级告警', enabled: true },
    { id: 'rule-02', name: '中等级告警自动派单', target: '中等级告警', enabled: true },
  ],
  eventLevels: [
    { id: 'level-01', name: '一级事件', severity: 1, timeout: '10m' },
    { id: 'level-02', name: '二级事件', severity: 2, timeout: '20m' },
    { id: 'level-03', name: '三级事件', severity: 3, timeout: '30m' },
  ],
  algorithms: [
    { id: 'algo-01', name: '目标检测', version: 'v2.3', status: '已发布' },
    { id: 'algo-02', name: '越界识别', version: 'v1.8', status: '测试中' },
    { id: 'algo-03', name: '烟火识别', version: 'v3.1', status: '已发布' },
  ],
  algorithmRuns: [
    { id: 'run-01', scenario: '园区安防', algorithm: '目标检测', status: '运行中' },
    { id: 'run-02', scenario: '水域巡检', algorithm: '越界识别', status: '已完成' },
  ],
  loginLogs: [
    { id: 'login-1', operator: '调度管理员', action: '登录成功', time: '2026-03-23 02:45:11' },
    { id: 'login-2', operator: '李沐', action: '登录成功', time: '2026-03-23 01:28:44' },
  ],
  operationLogs: [
    { id: 'op-1', operator: '调度管理员', action: '更新菜单权限', time: '2026-03-23 02:51:09' },
    { id: 'op-2', operator: '张静', action: '查看审计日志', time: '2026-03-23 02:09:32' },
  ],
  droneLiveStates: [
    {
      droneId: 'drone-01',
      droneCode: 'UAV-1001',
      taskId: 'task-02',
      online: true,
      battery: 78,
      speed: 12.6,
      heading: 92,
      signal: 96,
      timestamp: '2026-03-23 03:15:00',
      position: { longitude: 121.4737, latitude: 31.2304, altitude: 128 },
    },
    {
      droneId: 'drone-03',
      droneCode: 'UAV-1003',
      taskId: null,
      online: true,
      battery: 64,
      speed: 0,
      heading: 0,
      signal: 90,
      timestamp: '2026-03-23 03:12:00',
      position: { longitude: 121.804, latitude: 31.1443, altitude: 12 },
    },
  ],
  telemetryHistory: [
    {
      droneId: 'drone-01',
      timestamp: '2026-03-23 03:10:00',
      battery: 81,
      speed: 11.8,
      heading: 87,
      signal: 97,
      position: { longitude: 121.4681, latitude: 31.2288, altitude: 126 },
    },
    {
      droneId: 'drone-01',
      timestamp: '2026-03-23 03:15:00',
      battery: 78,
      speed: 12.6,
      heading: 92,
      signal: 96,
      position: { longitude: 121.4737, latitude: 31.2304, altitude: 128 },
    },
  ],
  mediaAssets: [
    {
      id: 'asset-01',
      droneId: 'drone-01',
      taskId: 'task-02',
      alarmId: 'alarm-02',
      type: 'image',
      bucket: 'uav-media',
      objectKey: '2026/03/23/drone-01/fire-alert-01.jpg',
      url: 'minio://uav-media/2026/03/23/drone-01/fire-alert-01.jpg',
      capturedAt: '2026-03-23 03:15:06',
      status: 'indexed',
    },
  ],
  eventReplay: [],
});

@Injectable()
export class AppStoreService implements OnModuleInit {
  private readonly filePath = process.env.APP_DATA_PATH ?? 'data/app-store.json';
  private state: AppStoreState = defaultState();

  constructor(
    @Optional() private readonly databaseService?: DatabaseService,
    @Optional() private readonly realtimeAuditRepository?: RealtimeAuditRepository,
    @Optional() private readonly hotStateService?: HotStateService,
  ) {}

  async onModuleInit() {
    await this.load();
  }

  async read(): Promise<AppStoreState> {
    return this.state;
  }

  async write(nextState: AppStoreState) {
    this.state = nextState;
    await mkdir(dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(this.state, null, 2), 'utf8');
  }

  async appendLoginLog(operator: string, action: string) {
    if (this.databaseService?.isPostgresEnabled() && this.realtimeAuditRepository) {
      await this.realtimeAuditRepository.appendAuditLog('login', operator, action);
      return;
    }

    const state = await this.read();
    state.loginLogs.unshift({
      id: `login-${Date.now()}`,
      operator,
      action,
      time: new Date().toISOString().replace('T', ' ').slice(0, 19),
    });
    await this.write(state);
  }

  async appendOperationLog(operator: string, action: string) {
    if (this.databaseService?.isPostgresEnabled() && this.realtimeAuditRepository) {
      await this.realtimeAuditRepository.appendAuditLog('operation', operator, action);
      return;
    }

    const state = await this.read();
    state.operationLogs.unshift({
      id: `op-${Date.now()}`,
      operator,
      action,
      time: new Date().toISOString().replace('T', ' ').slice(0, 19),
    });
    await this.write(state);
  }

  async appendEventReplay(event: EventReplayRecord) {
    if (this.databaseService?.isPostgresEnabled() && this.realtimeAuditRepository) {
      await this.realtimeAuditRepository.appendEventReplay(event);
      return;
    }

    const state = await this.read();
    state.eventReplay.unshift(event);
    state.eventReplay = state.eventReplay.slice(0, 5000);
    await this.write(state);
  }

  async upsertDroneLiveState(event: DroneHeartbeatEvent | DroneTelemetryEvent) {
    if (this.databaseService?.isPostgresEnabled() && this.realtimeAuditRepository) {
      const liveState = await this.realtimeAuditRepository.upsertDroneLiveState(event);
      await this.hotStateService?.upsertDroneState(liveState);
      return liveState;
    }

    const state = await this.read();
    const existing = state.droneLiveStates.find((item) => item.droneId === event.droneId);
    const nextState: DroneLiveState =
      'position' in event
        ? {
            droneId: event.droneId,
            droneCode: event.droneCode,
            taskId: event.taskId ?? existing?.taskId ?? null,
            online: true,
            battery: event.battery,
            speed: event.speed,
            heading: event.heading,
            signal: event.signal,
            timestamp: event.timestamp,
            position: event.position,
          }
        : {
            droneId: event.droneId,
            droneCode: event.droneCode,
            taskId: existing?.taskId ?? null,
            online: event.online,
            battery: existing?.battery ?? 100,
            speed: existing?.speed ?? 0,
            heading: existing?.heading ?? 0,
            signal: existing?.signal ?? 100,
            timestamp: event.timestamp,
            position: existing?.position ?? { longitude: 0, latitude: 0, altitude: 0 },
          };

    if (existing) {
      Object.assign(existing, nextState);
    } else {
      state.droneLiveStates.unshift(nextState);
    }

    await this.write(state);
    await this.hotStateService?.upsertDroneState(nextState);
    return nextState;
  }

  async appendTelemetryPoint(point: TelemetryTrackPoint & { taskId?: string | null }) {
    if (this.databaseService?.isPostgresEnabled() && this.realtimeAuditRepository) {
      await this.realtimeAuditRepository.appendTelemetryPoint(point);
      return;
    }

    const state = await this.read();
    state.telemetryHistory.unshift(point);
    state.telemetryHistory = state.telemetryHistory.slice(0, 20000);
    await this.write(state);
  }

  async appendMediaAsset(asset: MediaAssetSummary) {
    const state = await this.read();
    state.mediaAssets.unshift(asset);
    await this.write(state);
  }

  private async load() {
    try {
      const raw = await readFile(this.filePath, 'utf8');
      this.state = { ...defaultState(), ...(JSON.parse(raw) as Partial<AppStoreState>) };
    } catch {
      this.state = defaultState();
      await this.write(this.state);
    }
  }
}
