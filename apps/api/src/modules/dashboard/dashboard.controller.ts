import { Controller, Get } from '@nestjs/common';

@Controller('system')
export class DashboardController {
  @Get('summary')
  getSummary() {
    return {
      metrics: [
        { label: '在线无人机', value: '18', trend: '+2' },
        { label: '待执行任务', value: '6', trend: '+1' },
        { label: '未处理告警', value: '4', trend: '-1' },
      ],
    };
  }
}

