import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { MigrationStubService } from '../../common/services/migration-stub.service';

@Controller('v1')
@UseGuards(JwtAuthGuard)
export class CustomersController {
  constructor(private readonly stub: MigrationStubService) {}

  private notMigrated(
    action: string,
    method: string,
    path: string,
    body?: unknown,
    params?: unknown,
  ) {
    return this.stub.notMigrated({
      controller: 'CustomersController',
      action,
      method,
      path,
      body,
      params,
    });
  }

  @Get('customer/:userId')
  getCustomerByID(@Param('userId') userId: string) {
    return this.notMigrated(
      'getCustomerByID',
      'GET',
      '/api/v1/customer/{userId}',
      undefined,
      { userId },
    );
  }

  @Get('customers/latest')
  getLatestCustomer() {
    return this.notMigrated('getLatestCustomer', 'GET', '/api/v1/customers/latest');
  }

  @Post('customers')
  getCustomers(@Body() body: Record<string, unknown>) {
    return this.notMigrated('getCustomers', 'POST', '/api/v1/customers', body);
  }

  @Post('addCustomerAndNote')
  addCustomerAndNote(@Body() body: Record<string, unknown>) {
    return this.notMigrated('addCustomerAndNote', 'POST', '/api/v1/addCustomerAndNote', body);
  }

  @Post('addCustomerByExcel')
  addCustomerByExcel(@Body() body: Record<string, unknown>) {
    return this.notMigrated('addCustomerByExcel', 'POST', '/api/v1/addCustomerByExcel', body);
  }

  @Post('addCustomer')
  addCustomer(@Body() body: Record<string, unknown>) {
    return this.notMigrated('addCustomer', 'POST', '/api/v1/addCustomer', body);
  }

  @Get('duplicateCustomer/:id')
  duplicateCustomer(@Param('id') id: string) {
    return this.notMigrated(
      'duplicateCustomer',
      'GET',
      '/api/v1/duplicateCustomer/{id}',
      undefined,
      { id },
    );
  }

  @Post('importFile')
  downloadFile(@Body() body: Record<string, unknown>) {
    return this.notMigrated('downloadFile', 'POST', '/api/v1/importFile', body);
  }

  @Post('exportCustomer')
  exportCustomer(@Body() body: Record<string, unknown>) {
    return this.notMigrated('exportCustomer', 'POST', '/api/v1/exportCustomer', body);
  }

  @Post('addCustomerAcbs')
  addCustomerAcbs(@Body() body: Record<string, unknown>) {
    return this.notMigrated('addCustomerAcbs', 'POST', '/api/v1/addCustomerAcbs', body);
  }

  @Post('addCustomerNew')
  addCustomerNew(@Body() body: Record<string, unknown>) {
    return this.notMigrated('addCustomerNew', 'POST', '/api/v1/addCustomerNew', body);
  }

  @Post('addCusByZalo')
  addCusByZalo(@Body() body: Record<string, unknown>) {
    return this.notMigrated('addCusByZalo', 'POST', '/api/v1/addCusByZalo', body);
  }

  @Post('customersField')
  getCustomerField(@Body() body: Record<string, unknown>) {
    return this.notMigrated('getCustomerField', 'POST', '/api/v1/customersField', body);
  }

  @Post('addCustomerField')
  addCustomerField(@Body() body: Record<string, unknown>) {
    return this.notMigrated('addCustomerField', 'POST', '/api/v1/addCustomerField', body);
  }

  @Put('updateCustomerField')
  updateCustomerField(@Body() body: Record<string, unknown>) {
    return this.notMigrated('updateCustomerField', 'PUT', '/api/v1/updateCustomerField', body);
  }

  @Put('deleteCustomerField')
  deleteCustomerField(@Body() body: Record<string, unknown>) {
    return this.notMigrated('deleteCustomerField', 'PUT', '/api/v1/deleteCustomerField', body);
  }

  @Put('updateDefaultView')
  updateDefaultView(@Body() body: Record<string, unknown>) {
    return this.notMigrated('updateDefaultView', 'PUT', '/api/v1/updateDefaultView', body);
  }

  @Post('updateCustomerFieldData')
  updateCustomerFieldData(@Body() body: Record<string, unknown>) {
    return this.notMigrated(
      'updateCustomerFieldData',
      'POST',
      '/api/v1/updateCustomerFieldData',
      body,
    );
  }

  @Post('updateCustomerV2')
  updateCustomerV2(@Body() body: Record<string, unknown>) {
    return this.notMigrated('updateCustomerV2', 'POST', '/api/v1/updateCustomerV2', body);
  }

  @Post('updateCustomer')
  updateCustomer(@Body() body: Record<string, unknown>) {
    return this.notMigrated('updateCustomer', 'POST', '/api/v1/updateCustomer', body);
  }

  @Get('removeCustomer/:id')
  removeCustomer(@Param('id') id: string) {
    return this.notMigrated(
      'removeCustomer',
      'GET',
      '/api/v1/removeCustomer/{id}',
      undefined,
      { id },
    );
  }

  @Put('removeCustomers')
  removeCustomers(@Body() body: Record<string, unknown>) {
    return this.notMigrated('removeCustomers', 'PUT', '/api/v1/removeCustomers', body);
  }

  @Put('updateCustomerTags/:id')
  updateCustomerTags(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.notMigrated('updateCustomerTags', 'PUT', '/api/v1/updateCustomerTags/{id}', body, {
      id,
    });
  }

  @Get('getCustomerByPhone/:phone')
  getCustomerByPhone(@Param('phone') phone: string) {
    return this.notMigrated(
      'getCustomerByPhone',
      'GET',
      '/api/v1/getCustomerByPhone/{phone}',
      undefined,
      { phone },
    );
  }

  @Get('getInfoCustomerAcbs/:phone')
  getInfoCustomerAcbs(@Param('phone') phone: string) {
    return this.notMigrated(
      'getInfoCustomerAcbs',
      'GET',
      '/api/v1/getInfoCustomerAcbs/{phone}',
      undefined,
      { phone },
    );
  }
}
