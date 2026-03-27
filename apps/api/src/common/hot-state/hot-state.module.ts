import { Global, Module } from '@nestjs/common';
import { HotStateService } from './hot-state.service';

@Global()
@Module({
  providers: [HotStateService],
  exports: [HotStateService],
})
export class HotStateModule {}
