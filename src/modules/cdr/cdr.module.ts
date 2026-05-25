import { Module } from '@nestjs/common';
import { CommonModule } from '../../common/common.module';
import { CdrController } from './cdr.controller';
import { CdrService } from './cdr.service';

@Module({
  imports: [CommonModule],
  controllers: [CdrController],
  providers: [CdrService],
})
export class CdrModule {}
