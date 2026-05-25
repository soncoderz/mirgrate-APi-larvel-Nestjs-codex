import {
  Body,
  Controller,
  NotFoundException,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { MigrationStubService } from '../../common/services/migration-stub.service';

const protectedActionMap: Record<string, string> = {
  getCallsLog: 'getCallsLog',
  getStaticCallsLog: 'getStaticCalls',
  reportByYear: 'reportByYear',
  getCallDetail: 'getCallDetail',
  getStaticCallDetail: 'getStaticCallDetail',
  getVoiceBoxCalls: 'getVoiceBoxCalls',
  getPostmanCalls: 'getPostmanCalls',
  getStaticPostmanCalls: 'getStaticPostmanCalls',
  reportAnsweredOutbound: 'reportAnsweredOutbound',
  reportAnsweredInbound: 'reportAnsweredInbound',
  reportAnsweredInboundDetail: 'reportAnsweredInboundDetail',
  searchExtensions: 'searchExtensions',
  reportSummaryCalls: 'reportSummaryCalls',
  getCSATSummary: 'getCSATSummary',
  getCSATDetail: 'getCSATDetail',
  reportOutboundByAgents: 'reportOutboundByAgents',
  reportOutboundByDates: 'reportOutboundByDates',
  reportBilling: 'reportBilling',
  reportSummaryAgentCallInOut: 'reportSummaryAgentCallInOut',
  getFavouriteCalls: 'getFavouriteCallsv2',
  reportInOut: 'reportInOut',
  getCSATSummaryv2: 'getCSATSummaryv2',
  getCSATDetailv2: 'getCSATDetailv2',
  exportExcelv3: 'exportExcelv3',
  exportExcelByFastExcel: 'exportExcelByFastExcel',
  getCallsOvertime: 'getCallsOvertime',
  getProviderPrefix: 'getProviderPrefix',
  reportDepartment: 'reportDepartment',
  getQueuePerformance: 'getQueuePerformance',
  getIntervalTrend: 'getIntervalTrend',
  getAgentPerformance: 'getAgentPerformance',
  getAgentStatus: 'getAgentStatus',
  reportBillingRate: 'reportBillingRate',
  reportCallZCC: 'reportCallZCC',
  transferDataToHistory: 'transferDataToHistory',
  exportBilling: 'exportBilling',
  exportExcelData: 'exportExcelData',
  exportExcelFile: 'exportExcelFile',
  reportDidSummary: 'reportDidSummary',
  reportDidByCallLength: 'reportDidByCallLength',
  reportAgentSummary: 'reportAgentSummary',
  exportExcelReportKPI: 'exportExcelReportKPI',
};

@Controller('v1/cdr')
export class CdrController {
  constructor(private readonly stub: MigrationStubService) {}

  private notMigrated(action: string, path: string, body?: unknown) {
    return this.stub.notMigrated({
      controller: 'CdrController',
      action,
      method: 'POST',
      path,
      body,
    });
  }

  @Post('getCalls')
  getCalls(@Body() body: Record<string, unknown>) {
    return this.notMigrated('getCalls', '/api/v1/cdr/getCalls', body);
  }

  @Post('getStaticCalls')
  getStaticCalls(@Body() body: Record<string, unknown>) {
    return this.notMigrated('getStaticCalls', '/api/v1/cdr/getStaticCalls', body);
  }

  @Post('getStaticCallsv2')
  getStaticCallsv2(@Body() body: Record<string, unknown>) {
    return this.notMigrated('getStaticCallsv2', '/api/v1/cdr/getStaticCallsv2', body);
  }

  @Post('exportExcelv2')
  exportExcelv2(@Body() body: Record<string, unknown>) {
    return this.notMigrated('exportExcelv2', '/api/v1/cdr/exportExcelv2', body);
  }

  @Post(':action')
  @UseGuards(JwtAuthGuard)
  protectedPost(@Param('action') action: string, @Body() body: Record<string, unknown>) {
    const laravelAction = protectedActionMap[action];
    if (!laravelAction) {
      throw new NotFoundException({
        success: false,
        message: `CDR endpoint ${action} is not registered in Laravel routes/api.php`,
      });
    }

    return this.notMigrated(laravelAction, `/api/v1/cdr/${action}`, body);
  }
}
