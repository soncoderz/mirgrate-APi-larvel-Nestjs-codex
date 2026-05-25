import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ConnectorGuard } from '../../common/guards/connector.guard';
import { MigrationStubService } from '../../common/services/migration-stub.service';

const queueLogActionMap: Record<string, string> = {
  reportBySummary: 'reportBySummary',
  reportByQueues: 'reportByQueues',
  reportDistributionDetailed: 'reportDistributionDetailed',
  getQueueLog: 'getQueueLog',
  reportAnsweredServiceLevel: 'reportAnsweredServiceLevel',
  reportAnsweredByQueues: 'reportAnsweredByQueues',
  reportAnsweredByAgents: 'reportAnsweredByAgents',
  reportAnsweredByQueuesAgents: 'reportAnsweredByQueuesAgents',
  reportAnsweredDisconnectionCause: 'reportAnsweredDisconnectionCause',
  reportAnsweredByCallLength: 'reportAnsweredByCallLength',
  reportAnsweredCallsDetail: 'reportAnsweredCallsDetail',
  reportTransfer: 'reportTransfer',
  reportByYear: 'reportByYear',
  reportServiceCallCenter: 'reportServiceCallCenter',
  reportKPI: 'reportKPI',
  exportCustomData: 'exportCustomData',
  reportAbandonServiceLevel: 'reportAbandonServiceLevel',
  reportUnAnsweredDisconnectionCause: 'reportUnAnsweredDisconnectionCause',
  reportUnAnsweredByQueues: 'reportUnAnsweredByQueues',
  reportRingNoAnsweredByAgents: 'reportRingNoAnsweredByAgents',
  reportUnAnsweredCallsDetail: 'reportUnAnsweredCallsDetail',
  reportAgentAvailability: 'reportAgentAvailability',
  reportAgentSessionAndPause: 'reportAgentSessionAndPause',
  reportRecallsOnAnsweredCalls: 'reportRecallsOnAnsweredCalls',
  reportListOfRecallClusters: 'reportListOfRecallClusters',
  reportCallsDetailByCallerIds: 'reportCallsDetailByCallerIds',
  reportRecallDetailsOnAnsweredCalls: 'reportRecallDetailsOnAnsweredCalls',
  reportDistributionQueuesByDate: 'reportDistributionQueuesByDate',
  exportExcel: 'exportReportQueue',
  exportReport: 'exportReport',
  exportReportv2: 'exportReport',
  reportQueueAgentAction: 'reportQueueAgentAction',
  reportDetailAgentAction: 'reportDetailAgentAction',
  reportQueueAgentKPI: 'reportQueueAgentKPI',
  reportDetailAgent: 'reportDetailAgent',
  exportQueueLogDetail: 'exportQueueLogDetail',
  reportSummaryAgentAction: 'reportSummaryAgentAction',
  reportQueueLogMissCall: 'reportQueueLogMissCall',
  reportQueueLogMissCallDetail: 'reportQueueLogMissCallDetail',
  reportQueueLogMissCallToday: 'reportQueueLogMissCallToday',
  reportSummaryQueueLogMissCallToday: 'reportSummaryQueueLogMissCallToday',
  updateQueueLogMissCallToday: 'updateQueueLogMissCallToday',
  reportAgentKPI: 'reportAgentKPI',
  reportAgentSummary: 'reportAgentSummary',
  reportAgentKPIByDate: 'reportAgentKPIByDate',
};

@Controller('connector')
@UseGuards(ConnectorGuard)
export class ConnectorController {
  constructor(private readonly stub: MigrationStubService) {}

  @Get(['groupBySecret', 'groupBySecret/:secret'])
  getGroupBySecret(@Param('secret') secret?: string) {
    return this.stub.notMigrated({
      controller: 'GroupsController',
      action: 'getGroupBySecret',
      method: 'GET',
      path: '/api/connector/groupBySecret/{secret?}',
      params: { secret },
    });
  }

  @Post('usersByExt')
  usersByExt(@Body() body: Record<string, unknown>) {
    return this.stub.notMigrated({
      controller: 'UsersController',
      action: 'getUserInfoByExtension',
      method: 'POST',
      path: '/api/connector/usersByExt',
      body,
    });
  }

  @Post('cdr/getStaticCalls')
  getStaticCalls(@Body() body: Record<string, unknown>) {
    return this.stub.notMigrated({
      controller: 'CdrController',
      action: 'getStaticCalls',
      method: 'POST',
      path: '/api/connector/cdr/getStaticCalls',
      body,
    });
  }

  @Post('cdr/getCalls')
  getCalls(@Body() body: Record<string, unknown>) {
    return this.stub.notMigrated({
      controller: 'CdrController',
      action: 'getCalls',
      method: 'POST',
      path: '/api/connector/cdr/getCalls',
      body,
    });
  }

  @Get('queuelog/reportDistributionDetailedByCallid/:callid')
  reportDistributionDetailedByCallid(@Param('callid') callid: string) {
    return this.stub.notMigrated({
      controller: 'QueueLogController',
      action: 'reportDistributionDetailedByCallid',
      method: 'GET',
      path: '/api/connector/queuelog/reportDistributionDetailedByCallid/{callid}',
      params: { callid },
    });
  }

  @Post('queuelog/:action')
  queueLogPost(@Param('action') action: string, @Body() body: Record<string, unknown>) {
    const laravelAction = queueLogActionMap[action];
    if (!laravelAction) {
      throw new NotFoundException({
        success: false,
        message: `Connector QueueLog endpoint ${action} is not registered in Laravel routes/api.php`,
      });
    }

    return this.stub.notMigrated({
      controller: 'QueueLogController',
      action: laravelAction,
      method: 'POST',
      path: `/api/connector/queuelog/${action}`,
      body,
    });
  }
}
