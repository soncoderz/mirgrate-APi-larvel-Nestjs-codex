import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { MigrationStubService } from '../../common/services/migration-stub.service';

const protectedActionMap: Record<string, string> = {
  reportUnAnsweredByQueues: 'reportUnAnsweredByQueues',
  exportExcelv2: 'exportExcelv2',
  getQueueLogMissCall: 'reportQueueLogMissCallDetail',
  getInboundCalls: 'getInboundCalls',
};

@Controller('v1/queuelog')
export class QueueLogsController {
  constructor(private readonly stub: MigrationStubService) {}

  @Get('updateNoAnswerQueueLog')
  updateNoAnswerQueueLog() {
    return this.stub.notMigrated({
      controller: 'QueueLogController',
      action: 'updateNoAnswerQueueLog',
      method: 'GET',
      path: '/api/v1/queuelog/updateNoAnswerQueueLog',
    });
  }

  @Post(':action')
  @UseGuards(JwtAuthGuard)
  protectedPost(@Param('action') action: string, @Body() body: Record<string, unknown>) {
    const laravelAction = protectedActionMap[action];
    if (!laravelAction) {
      throw new NotFoundException({
        success: false,
        message: `QueueLog endpoint ${action} is not registered in /api/v1/queuelog routes.`,
      });
    }

    return this.stub.notMigrated({
      controller: 'QueueLogController',
      action: laravelAction,
      method: 'POST',
      path: `/api/v1/queuelog/${action}`,
      body,
    });
  }
}
