import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ConnectorGuard } from './guards/connector.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { DateHelperService } from './services/date-helper.service';
import { MigrationStubService } from './services/migration-stub.service';
import { QueryHelperService } from './services/query-helper.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET') || 'migration-local-secret',
        signOptions: {
          expiresIn: config.get<string>('JWT_EXPIRES_IN', '1d') as never,
        },
      }),
    }),
  ],
  providers: [
    ConnectorGuard,
    DateHelperService,
    JwtAuthGuard,
    MigrationStubService,
    QueryHelperService,
  ],
  exports: [
    ConnectorGuard,
    DateHelperService,
    JwtAuthGuard,
    MigrationStubService,
    QueryHelperService,
    JwtModule,
  ],
})
export class CommonModule {}
