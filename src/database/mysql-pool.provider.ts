import { ConfigService } from '@nestjs/config';
import { createPool, Pool } from 'mysql2/promise';

type MysqlEnvMap = {
  host: string;
  port: string;
  database: string;
  username: string;
  password: string;
};

export function createMysqlPool(
  config: ConfigService,
  env: MysqlEnvMap,
): Pool {
  return createPool({
    host: config.get<string>(env.host, '127.0.0.1'),
    port: Number(config.get<string>(env.port, '3306')),
    database: config.get<string>(env.database, ''),
    user: config.get<string>(env.username, 'root'),
    password: config.get<string>(env.password, ''),
    waitForConnections: true,
    connectionLimit: 10,
    timezone: 'Z',
    namedPlaceholders: true,
  });
}
