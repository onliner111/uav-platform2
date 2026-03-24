import { Global, Module } from '@nestjs/common';
import { AppStoreService } from './app-store.service';

@Global()
@Module({
  providers: [AppStoreService],
  exports: [AppStoreService],
})
export class AppStoreModule {}
