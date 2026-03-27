import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { ResourceModule } from './modules/resource/resource.module';
import { FlightTaskModule } from './modules/flight-task/flight-task.module';
import { AlarmModule } from './modules/alarm/alarm.module';
import { WorkflowModule } from './modules/workflow/workflow.module';
import { AlgorithmModule } from './modules/algorithm/algorithm.module';
import { AuditModule } from './modules/audit/audit.module';
import { FileModule } from './modules/file/file.module';
import { RbacModule } from './modules/rbac/rbac.module';
import { OrgAdminModule } from './modules/org-admin/org-admin.module';
import { RouteModule } from './modules/route/route.module';
import { WorkOrderModule } from './modules/work-order/work-order.module';
import { AppStoreModule } from './common/persistence/app-store.module';
import { EventBusModule } from './common/event-bus/event-bus.module';
import { HotStateModule } from './common/hot-state/hot-state.module';
import { RealtimeModule } from './modules/realtime/realtime.module';
import { IngestModule } from './modules/ingest/ingest.module';
import { MediaModule } from './modules/media/media.module';
import { EventsModule } from './modules/events/events.module';
import { DatabaseModule } from './database/database.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    AppStoreModule,
    EventBusModule,
    HotStateModule,
    HealthModule,
    AuthModule,
    DashboardModule,
    ResourceModule,
    FlightTaskModule,
    AlarmModule,
    WorkflowModule,
    AlgorithmModule,
    AuditModule,
    FileModule,
    RbacModule,
    OrgAdminModule,
    RouteModule,
    WorkOrderModule,
    RealtimeModule,
    IngestModule,
    MediaModule,
    EventsModule,
  ],
})
export class AppModule {}
