import { Global, Module } from '@nestjs/common';
import { DatabaseService } from './database.service';
import { AlgorithmMediaRepository } from './repositories/algorithm-media.repository';
import { IdentityRepository } from './repositories/identity.repository';
import { RealtimeAuditRepository } from './repositories/realtime-audit.repository';
import { ResourceRepository } from './repositories/resource.repository';
import { RouteTaskRepository } from './repositories/route-task.repository';
import { WorkflowAlarmRepository } from './repositories/workflow-alarm.repository';

@Global()
@Module({
  providers: [
    DatabaseService,
    IdentityRepository,
    ResourceRepository,
    RouteTaskRepository,
    WorkflowAlarmRepository,
    AlgorithmMediaRepository,
    RealtimeAuditRepository,
  ],
  exports: [
    DatabaseService,
    IdentityRepository,
    ResourceRepository,
    RouteTaskRepository,
    WorkflowAlarmRepository,
    AlgorithmMediaRepository,
    RealtimeAuditRepository,
  ],
})
export class DatabaseModule {}
