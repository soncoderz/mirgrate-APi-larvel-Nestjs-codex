import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import { Pool, RowDataPacket } from 'mysql2/promise';
import { MAIN_DB, PBX_DB, VOICE_DB } from './database.tokens';
import { DatabaseConnectionName } from './database.types';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly pools: Record<DatabaseConnectionName, Pool>;

  constructor(
    @Inject(MAIN_DB) main: Pool,
    @Inject(VOICE_DB) voice: Pool,
    @Inject(PBX_DB) pbx: Pool,
  ) {
    this.pools = { main, voice, pbx };
  }

  async query<T extends RowDataPacket[] = RowDataPacket[]>(
    connection: DatabaseConnectionName,
    sql: string,
    params?: unknown,
  ): Promise<T> {
    const [rows] = await this.pools[connection].query<T>(sql, params as never);
    return rows;
  }

  pool(connection: DatabaseConnectionName) {
    return this.pools[connection];
  }

  async onModuleDestroy() {
    await Promise.all(Object.values(this.pools).map((pool) => pool.end()));
  }
}
