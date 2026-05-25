import { Injectable } from '@nestjs/common';
import { MigrationStubService } from '../../common/services/migration-stub.service';

@Injectable()
export class AuthService {
  constructor(private readonly stub: MigrationStubService) {}

  notMigrated(action: string, method: string, path: string, body?: unknown) {
    return this.stub.notMigrated({
      controller: 'UsersController',
      action,
      method,
      path,
      body,
    });
  }
}
