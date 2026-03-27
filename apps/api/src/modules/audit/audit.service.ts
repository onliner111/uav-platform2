import { Injectable } from '@nestjs/common';
import { AppStoreService } from '../../common/persistence/app-store.service';
import { DatabaseService } from '../../database/database.service';
import { RealtimeAuditRepository } from '../../database/repositories/realtime-audit.repository';

@Injectable()
export class AuditService {
  constructor(
    private readonly appStoreService: AppStoreService,
    private readonly databaseService: DatabaseService,
    private readonly realtimeAuditRepository: RealtimeAuditRepository,
  ) {}

  async getLoginLogs() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.realtimeAuditRepository.listLoginLogs();
    }

    return (await this.appStoreService.read()).loginLogs;
  }

  async getOperationLogs() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.realtimeAuditRepository.listOperationLogs();
    }

    return (await this.appStoreService.read()).operationLogs;
  }
}
