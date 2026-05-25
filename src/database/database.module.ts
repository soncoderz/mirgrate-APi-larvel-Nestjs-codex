import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DatabaseService } from './database.service';
import { MAIN_DB, PBX_DB, VOICE_DB } from './database.tokens';
import { createMysqlPool } from './mysql-pool.provider';

@Module({
  providers: [
    {
      provide: MAIN_DB,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        createMysqlPool(config, {
          host: 'DB_HOST',
          port: 'DB_PORT',
          database: 'DB_DATABASE',
          username: 'DB_USERNAME',
          password: 'DB_PASSWORD',
        }),
    },
    {
      provide: VOICE_DB,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        createMysqlPool(config, {
          host: 'DB_HOST_VOICE',
          port: 'DB_PORT_VOICE',
          database: 'DB_DATABASE_VOICE',
          username: 'DB_USERNAME_VOICE',
          password: 'DB_PASSWORD_VOICE',
        }),
    },
    {
      provide: PBX_DB,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        createMysqlPool(config, {
          host: 'DB_HOST_PBX',
          port: 'DB_PORT_PBX',
          database: 'DB_DATABASE_PBX',
          username: 'DB_USERNAME_PBX',
          password: 'DB_PASSWORD_PBX',
        }),
    },
    DatabaseService,
  ],
  exports: [DatabaseService],
})
export class DatabaseModule {}
