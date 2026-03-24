import { Module } from '@nestjs/common';
import { FlightTaskController } from './flight-task.controller';
import { FlightTaskService } from './flight-task.service';

@Module({
  controllers: [FlightTaskController],
  providers: [FlightTaskService],
})
export class FlightTaskModule {}
