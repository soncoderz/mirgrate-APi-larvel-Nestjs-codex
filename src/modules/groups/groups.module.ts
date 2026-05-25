import { Module } from '@nestjs/common';
import { CommonModule } from '../../common/common.module';
import { GroupsController, GroupsPublicController } from './groups.controller';
import { GroupsService } from './groups.service';

@Module({
  imports: [CommonModule],
  controllers: [GroupsPublicController, GroupsController],
  providers: [GroupsService],
})
export class GroupsModule {}
