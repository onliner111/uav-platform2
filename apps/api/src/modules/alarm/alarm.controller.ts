import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { AlarmService } from './alarm.service';
import { EscalateAlarmDto } from './dto/alarm-action.dto';

@Controller('alarms')
export class AlarmController {
  constructor(private readonly alarmService: AlarmService) {}

  @Get('overview')
  getOverview() {
    return this.alarmService.getOverview();
  }

  @Get()
  getAlarms() {
    return this.alarmService.getAlarms();
  }

  @Patch(':id/verify')
  verifyAlarm(@Param('id') id: string) {
    return this.alarmService.verifyAlarm(id);
  }

  @Patch(':id/escalate')
  escalateAlarm(@Param('id') id: string, @Body() dto: EscalateAlarmDto) {
    return this.alarmService.escalateAlarm(id, dto);
  }
}
