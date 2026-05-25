import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { MigrationStubService } from '../../common/services/migration-stub.service';
import { UpsertUserTypeDto } from './dto/upsert-user-type.dto';

@Controller('v1')
@UseGuards(JwtAuthGuard)
export class UserTypesController {
  constructor(private readonly stub: MigrationStubService) {}

  private notMigrated(
    action: string,
    method: string,
    path: string,
    body?: unknown,
    params?: unknown,
  ) {
    return this.stub.notMigrated({
      controller: 'UserTypeController',
      action,
      method,
      path,
      body,
      params,
    });
  }

  @Get('userType/:id')
  getUserType(@Param('id') id: string) {
    return this.notMigrated('getUserType', 'GET', '/api/v1/userType/{id}', undefined, {
      id,
    });
  }

  @Post('userTypesWithPage')
  getUserTypesWithPage(@Body() body: Record<string, unknown>) {
    return this.notMigrated(
      'getUserTypesWithPage',
      'POST',
      '/api/v1/userTypesWithPage',
      body,
    );
  }

  @Get('userTypes')
  getUserTypes() {
    return this.notMigrated('getUserTypes', 'GET', '/api/v1/userTypes');
  }

  @Post('insertUserType')
  insertUserType(@Body() body: UpsertUserTypeDto) {
    return this.notMigrated('insertUserType', 'POST', '/api/v1/insertUserType', body);
  }

  @Put('updateUserType/:id')
  updateUserType(@Param('id') id: string, @Body() body: UpsertUserTypeDto) {
    return this.notMigrated('updateUserType', 'PUT', '/api/v1/updateUserType/{id}', body, {
      id,
    });
  }

  @Delete('deleteUserType/:id')
  deleteUserType(@Param('id') id: string) {
    return this.notMigrated(
      'deleteUserType',
      'DELETE',
      '/api/v1/deleteUserType/{id}',
      undefined,
      { id },
    );
  }

  @Post('deleteUserTypes')
  deleteUserTypes(@Body() body: Record<string, unknown>) {
    return this.notMigrated('deleteUserTypes', 'POST', '/api/v1/deleteUserTypes', body);
  }
}
