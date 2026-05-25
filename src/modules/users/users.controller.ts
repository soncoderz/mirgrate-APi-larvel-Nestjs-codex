import {
  Body,
  Controller,
  HttpCode,
  Req,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { MigrationStubService } from '../../common/services/migration-stub.service';
import { UsersService } from './users.service';

type RequestWithUser = Request & { user?: Record<string, unknown> };

@Controller('v1')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(
    private readonly stub: MigrationStubService,
    private readonly users: UsersService,
  ) {}

  private notMigrated(
    action: string,
    method: string,
    path: string,
    body?: unknown,
    params?: unknown,
  ) {
    return this.stub.notMigrated({
      controller: 'UsersController',
      action,
      method,
      path,
      body,
      params,
    });
  }

  @Get('me')
  me(@Req() request: RequestWithUser) {
    return this.users.me(request.user);
  }

  @Post('users')
  @HttpCode(200)
  getUsers(@Body() body: Record<string, unknown>, @Req() request: RequestWithUser) {
    return this.users.getUsers(body, request.user);
  }

  @Post('usersByRole')
  getUsersByRole(@Body() body: Record<string, unknown>) {
    return this.notMigrated('getUsersByRole', 'POST', '/api/v1/usersByRole', body);
  }

  @Post('usersByExt')
  getUserInfoByExtension(@Body() body: Record<string, unknown>) {
    return this.notMigrated('getUserInfoByExtension', 'POST', '/api/v1/usersByExt', body);
  }

  @Get('user/:id')
  getUserByID(@Param('id') id: string) {
    return this.users.getUserByID(id);
  }

  @Post('updateUser')
  @HttpCode(200)
  updateUser(@Body() body: Record<string, unknown>, @Req() request: RequestWithUser) {
    return this.users.updateUser(body, request.user);
  }

  @Post('updateUserInfoByField')
  updateUserInfoByField(@Body() body: Record<string, unknown>) {
    return this.notMigrated(
      'updateUserInfoByField',
      'POST',
      '/api/v1/updateUserInfoByField',
      body,
    );
  }

  @Post('addUserAsMemberOfCompany')
  @HttpCode(200)
  addUserAsMemberOfCompany(@Body() body: Record<string, unknown>, @Req() request: RequestWithUser) {
    return this.users.addUserAsMemberOfCompany(body, request.user);
  }

  @Post('getUserNameByAgentsView')
  getUserNameByAgentsView(@Body() body: Record<string, unknown>) {
    return this.notMigrated(
      'getUserNameByAgentsView',
      'POST',
      '/api/v1/getUserNameByAgentsView',
      body,
    );
  }

  @Post('getUserModuleShow')
  getUserModuleShow(@Body() body: Record<string, unknown>) {
    return this.notMigrated('getUserModuleShow', 'POST', '/api/v1/getUserModuleShow', body);
  }

  @Post('getUsersByGroupId')
  getUsersByGroupId(@Body() body: Record<string, unknown>) {
    return this.notMigrated('getUsersByGroupId', 'POST', '/api/v1/getUsersByGroupId', body);
  }

  @Post('getHistory')
  getHistory(@Body() body: Record<string, unknown>) {
    return this.notMigrated('getHistory', 'POST', '/api/v1/getHistory', body);
  }

  @Post('duplicatePrivilege')
  duplicatePrivilege(@Body() body: Record<string, unknown>) {
    return this.notMigrated('duplicatePrivilege', 'POST', '/api/v1/duplicatePrivilege', body);
  }

  @Post('exportPrivilege')
  exportPrivilege(@Body() body: Record<string, unknown>) {
    return this.notMigrated('exportPrivilege', 'POST', '/api/v1/exportPrivilege', body);
  }

  @Post('unsetUserAvatar')
  unsetUserAvatar(@Body() body: Record<string, unknown>) {
    return this.notMigrated('unsetUserAvatar', 'POST', '/api/v1/unsetUserAvatar', body);
  }

  @Post('getConfigTrunkPDS')
  getConfigTrunkPDS(@Body() body: Record<string, unknown>) {
    return this.notMigrated('getConfigTrunkPDS', 'POST', '/api/v1/getConfigTrunkPDS', body);
  }

  @Post('insertConfigTrunkPDS')
  insertConfigTrunkPDS(@Body() body: Record<string, unknown>) {
    return this.notMigrated(
      'insertConfigTrunkPDS',
      'POST',
      '/api/v1/insertConfigTrunkPDS',
      body,
    );
  }

  @Post('updateConfigTrunkPDS')
  updateConfigTrunkPDS(@Body() body: Record<string, unknown>) {
    return this.notMigrated(
      'updateConfigTrunkPDS',
      'POST',
      '/api/v1/updateConfigTrunkPDS',
      body,
    );
  }

  @Post('deleteConfigTrunkPDS')
  deleteConfigTrunkPDS(@Body() body: Record<string, unknown>) {
    return this.notMigrated(
      'deleteConfigTrunkPDS',
      'POST',
      '/api/v1/deleteConfigTrunkPDS',
      body,
    );
  }

  @Post('getBlackList')
  getBlackList(@Body() body: Record<string, unknown>) {
    return this.notMigrated('getBlackList', 'POST', '/api/v1/getBlackList', body);
  }

  @Post('insertBlackList')
  insertBlackList(@Body() body: Record<string, unknown>) {
    return this.notMigrated('insertBlackList', 'POST', '/api/v1/insertBlackList', body);
  }

  @Post('updateBlackList')
  updateBlackList(@Body() body: Record<string, unknown>) {
    return this.notMigrated('updateBlackList', 'POST', '/api/v1/updateBlackList', body);
  }

  @Post('deleteBlackList')
  deleteBlackList(@Body() body: Record<string, unknown>) {
    return this.notMigrated('deleteBlackList', 'POST', '/api/v1/deleteBlackList', body);
  }

  @Post('importBlackList')
  importBlackList(@Body() body: Record<string, unknown>) {
    return this.notMigrated('importBlackList', 'POST', '/api/v1/importBlackList', body);
  }

  @Post('getUserTeam')
  getUserTeam(@Body() body: Record<string, unknown>) {
    return this.notMigrated('getUserTeam', 'POST', '/api/v1/getUserTeam', body);
  }

  @Post('UpsertUserTeam')
  upsertUserTeam(@Body() body: Record<string, unknown>) {
    return this.notMigrated('UpsertUserTeam', 'POST', '/api/v1/UpsertUserTeam', body);
  }

  @Post('deleteTeam')
  deleteTeam(@Body() body: Record<string, unknown>) {
    return this.notMigrated('deleteTeam', 'POST', '/api/v1/deleteTeam', body);
  }

  @Post('deleteUser')
  removeUser(@Body() body: Record<string, unknown>) {
    return this.notMigrated('removeUser', 'POST', '/api/v1/deleteUser', body);
  }

  @Post('deleteUsers')
  removeUsers(@Body() body: Record<string, unknown>) {
    return this.notMigrated('removeUsers', 'POST', '/api/v1/deleteUsers', body);
  }

  @Get('duplicateUser/:id')
  duplicateUser(@Param('id') id: string) {
    return this.notMigrated(
      'duplicateUser',
      'GET',
      '/api/v1/duplicateUser/{id}',
      undefined,
      { id },
    );
  }

  @Post('getUserLogs')
  getUserLogs(@Body() body: Record<string, unknown>) {
    return this.notMigrated('getUserLogs', 'POST', '/api/v1/getUserLogs', body);
  }

  @Post('deleteUserLog')
  deleteUserLog(@Body() body: Record<string, unknown>) {
    return this.notMigrated('deleteUserLog', 'POST', '/api/v1/deleteUserLog', body);
  }

  @Post('logoutUserManual')
  logoutUserManual(@Body() body: Record<string, unknown>) {
    return this.notMigrated('logoutUserManual', 'POST', '/api/v1/logoutUserManual', body);
  }

  @Get('getuserLogsByGroupId/:groupId')
  getuserLogsByGroupId(@Param('groupId') groupId: string) {
    return this.notMigrated(
      'getuserLogsByGroupId',
      'GET',
      '/api/v1/getuserLogsByGroupId/{groupId}',
      undefined,
      { groupId },
    );
  }

  @Post('exportUsers')
  exportUsers(@Body() body: Record<string, unknown>) {
    return this.notMigrated('exportUsers', 'POST', '/api/v1/exportUsers', body);
  }
}
