import { Injectable } from '@nestjs/common';
import { AppStoreService } from '../../common/persistence/app-store.service';

@Injectable()
export class AuditService {
  constructor(private readonly appStoreService: AppStoreService) {}

  async getLoginLogs() {
    return (await this.appStoreService.read()).loginLogs;
  }

  async getOperationLogs() {
    return (await this.appStoreService.read()).operationLogs;
  }
}
