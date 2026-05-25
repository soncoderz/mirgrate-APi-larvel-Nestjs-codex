import { Body, Controller, HttpCode, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('v1')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly users: UsersService,
  ) {}

  @Post('forgotPassword')
  forgotPassword(@Body() body: Record<string, unknown>) {
    return this.auth.notMigrated('forgotPassword', 'POST', '/api/v1/forgotPassword', body);
  }

  @Post('checkToken')
  checkToken(@Body() body: Record<string, unknown>) {
    return this.auth.notMigrated('me', 'POST', '/api/v1/checkToken', body);
  }

  @Post('checkRecaptcha')
  checkRecaptcha(@Body() body: Record<string, unknown>) {
    return this.auth.notMigrated('checkRecaptcha', 'POST', '/api/v1/checkRecaptcha', body);
  }

  @Post('changePasswordForgot')
  changePasswordForgot(@Body() body: Record<string, unknown>) {
    return this.auth.notMigrated(
      'changePasswordForgot',
      'POST',
      '/api/v1/changePasswordForgot',
      body,
    );
  }

  @Post('getUserToken')
  getUserToken(@Body() body: Record<string, unknown>) {
    return this.auth.notMigrated('getUserToken', 'POST', '/api/v1/getUserToken', body);
  }

  @Post('login')
  @HttpCode(200)
  login(@Body() body: LoginDto, @Req() request: Request) {
    return this.users.login(body, request);
  }

  @Post('loginv2')
  loginv2(@Body() body: LoginDto) {
    return this.auth.notMigrated('loginv3', 'POST', '/api/v1/loginv2', body);
  }

  @Post('loginExternal')
  loginExternal(@Body() body: Record<string, unknown>) {
    return this.auth.notMigrated('loginExternal', 'POST', '/api/v1/loginExternal', body);
  }

  @Post('logout')
  @HttpCode(200)
  logout(@Body() body: Record<string, unknown>, @Req() request: Request) {
    return this.users.logout(body, request);
  }

  @Post('logoutv2')
  logoutv2(@Body() body: Record<string, unknown>) {
    return this.auth.notMigrated('logoutv2', 'POST', '/api/v1/logoutv2', body);
  }

  @Post('addUserAsCompany')
  addUserAsCompany(@Body() body: Record<string, unknown>) {
    return this.auth.notMigrated('addUserAsCompany', 'POST', '/api/v1/addUserAsCompany', body);
  }

  @Post('addUserByExcel')
  addUserByExcel(@Body() body: Record<string, unknown>) {
    return this.auth.notMigrated('addUserByExcel', 'POST', '/api/v1/addUserByExcel', body);
  }

  @Post('resetPassword')
  resetPassword(@Body() body: Record<string, unknown>) {
    return this.auth.notMigrated('resetPassword', 'POST', '/api/v1/resetPassword', body);
  }
}
