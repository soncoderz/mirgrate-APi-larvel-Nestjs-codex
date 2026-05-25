import { Module } from '@nestjs/common';
import { CommonModule } from '../../common/common.module';
import { UserTypesController } from './user-types.controller';
import { UserTypesService } from './user-types.service';

@Module({
  imports: [CommonModule],
  controllers: [UserTypesController],
  providers: [UserTypesService],
})
export class UserTypesModule {}
