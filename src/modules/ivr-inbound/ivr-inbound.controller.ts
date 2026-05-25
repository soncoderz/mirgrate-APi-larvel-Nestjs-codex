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

const actionMap = new Set([
  'getIVRInboundDID',
  'getIVRInboundDIDWithPage',
  'addEditDIDForIVRInbound',
  'getIVRInboundRecord',
  'getIVRInboundRecordWithPage',
  'addEditRecordForIVRInbound',
  'getAndPlayRecord',
  'getIVRInboundInboundRoute',
  'addEditRouteForIVRInbound',
  'getIVRInboundTimeCondition',
  'getTimeCondition',
  'addEditTimeConditionForIVRInbound',
  'getTimeConditionByDID',
  'getIVRInboundTimeGroup',
  'getTimeGroup',
  'addEditTimeGroupForIVRInbound',
  'getIVRInboundIVR',
  'getIVR',
  'addEditIVRForIVRInbound',
]);

@Controller('v1/ivr_inbound')
@UseGuards(JwtAuthGuard)
export class IvrInboundController {
  constructor(private readonly stub: MigrationStubService) {}

  @Post(':action')
  handle(@Param('action') action: string, @Body() body: Record<string, unknown>) {
    if (!actionMap.has(action)) {
      throw new NotFoundException({
        success: false,
        message: `IVR inbound endpoint ${action} is not registered in Laravel routes/api.php`,
      });
    }

    return this.stub.notMigrated({
      controller: 'IvrInboundController',
      action,
      method: 'POST',
      path: `/api/v1/ivr_inbound/${action}`,
      body,
    });
  }
}
