import { Controller, Get, Param, Query } from '@nestjs/common';
import { RealtimeService } from './realtime.service';

@Controller('realtime')
export class RealtimeController {
  constructor(private readonly realtimeService: RealtimeService) {}

  @Get('drones')
  getDroneStates() {
    return this.realtimeService.getDroneStates();
  }

  @Get('drones/:id')
  getDroneState(@Param('id') id: string) {
    return this.realtimeService.getDroneState(id);
  }

  @Get('telemetry/history')
  getTelemetryHistory(@Query('droneId') droneId?: string, @Query('limit') limit?: string) {
    return this.realtimeService.getTelemetryHistory(droneId, limit ? Number(limit) : undefined);
  }
}
