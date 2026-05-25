import { Controller, Get, Param } from '@nestjs/common';
import { MigrationStubService } from '../../common/services/migration-stub.service';

@Controller('v1')
export class ExportsController {
  constructor(private readonly stub: MigrationStubService) {}

  @Get('export/:fileName')
  download(@Param('fileName') fileName: string) {
    return this.stub.notMigrated({
      controller: 'ExportController',
      action: 'download',
      method: 'GET',
      path: '/api/v1/export/{fileName}',
      params: { fileName },
    });
  }

  @Get('exportExample/:type')
  exportExample(@Param('type') type: string) {
    return this.stub.notMigrated({
      controller: 'ExportController',
      action: 'exportExample',
      method: 'GET',
      path: '/api/v1/exportExample/{type}',
      params: { type },
    });
  }
}
