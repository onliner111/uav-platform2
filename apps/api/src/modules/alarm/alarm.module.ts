import { Module } from '@nestjs/common';
import { AlarmController } from './alarm.controller';
import { AlarmService } from './alarm.service';
import { WorkOrderModule } from '../work-order/work-order.module';
import { WorkflowModule } from '../workflow/workflow.module';

@Module({
  imports: [WorkOrderModule, WorkflowModule],
  controllers: [AlarmController],
  providers: [AlarmService],
})
export class AlarmModule {}
