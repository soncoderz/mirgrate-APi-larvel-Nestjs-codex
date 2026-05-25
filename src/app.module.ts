import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CommonModule } from './common/common.module';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { CdrModule } from './modules/cdr/cdr.module';
import { ConnectorModule } from './modules/connector/connector.module';
import { CustomersModule } from './modules/customers/customers.module';
import { ExportsModule } from './modules/exports/exports.module';
import { GroupsModule } from './modules/groups/groups.module';
import { IvrInboundModule } from './modules/ivr-inbound/ivr-inbound.module';
import { QueueLogsModule } from './modules/queue-logs/queue-logs.module';
import { UsersModule } from './modules/users/users.module';
import { UserTypesModule } from './modules/user-types/user-types.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    CommonModule,
    DatabaseModule,
    AuthModule,
    UsersModule,
    GroupsModule,
    CustomersModule,
    CdrModule,
    QueueLogsModule,
    IvrInboundModule,
    UserTypesModule,
    ExportsModule,
    ConnectorModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
