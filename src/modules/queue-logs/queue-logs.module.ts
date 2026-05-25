import { Module } from '@nestjs/common';
import { CommonModule } from '../../common/common.module';
import { QueueLogsController } from './queue-logs.controller';
import { QueueLogsService } from './queue-logs.service';

@Module({
  imports: [CommonModule],
  controllers: [QueueLogsController],
  providers: [QueueLogsService],
})
export class QueueLogsModule {}
