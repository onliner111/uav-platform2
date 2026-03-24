import { Global, Module } from '@nestjs/common';
import { DatabaseService } from './database.service';
import { IdentityRepository } from './repositories/identity.repository';
import { ResourceRepository } from './repositories/resource.repository';

@Global()
@Module({
  providers: [DatabaseService, IdentityRepository, ResourceRepository],
  exports: [DatabaseService, IdentityRepository, ResourceRepository],
})
export class DatabaseModule {}
