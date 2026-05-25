import { Pool } from 'mysql2/promise';

export type DatabaseConnectionName = 'main' | 'voice' | 'pbx';

export type DatabasePools = Record<DatabaseConnectionName, Pool>;
