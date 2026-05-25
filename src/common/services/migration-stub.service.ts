import { HttpException, HttpStatus, Injectable } from '@nestjs/common';

type StubContext = {
  controller: string;
  action: string;
  method: string;
  path: string;
  params?: unknown;
  query?: unknown;
  body?: unknown;
};

@Injectable()
export class MigrationStubService {
  notMigrated(context: StubContext): never {
    throw new HttpException(
      {
        success: false,
        code: 'NOT_MIGRATED',
        message: 'Endpoint is scaffolded and waiting for Laravel logic migration.',
        laravel: `${context.controller}@${context.action}`,
        method: context.method,
        path: context.path,
        params: context.params ?? {},
        query: context.query ?? {},
        body: context.body ?? {},
      },
      HttpStatus.NOT_IMPLEMENTED,
    );
  }
}
