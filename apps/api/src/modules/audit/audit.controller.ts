import { Controller, Get } from '@nestjs/common';
import { AuditService } from './audit.service';

@Controller('audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get('login-logs')
  getLoginLogs() {
    return this.auditService.getLoginLogs();
  }

  @Get('operation-logs')
  getOperationLogs() {
    return this.auditService.getOperationLogs();
  }
}

