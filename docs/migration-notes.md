# Migration Notes

## Laravel to NestJS module map

| Laravel | NestJS |
| --- | --- |
| `UsersController` public auth methods | `AuthModule` |
| `UsersController` protected user methods | `UsersModule` |
| `UserTypeController` | `UserTypesModule` |
| `GroupsController` | `GroupsModule` |
| `CustomersController` routes | `CustomersModule` |
| `CdrController` | `CdrModule` |
| `QueueLogController` | `QueueLogsModule` |
| `IvrInboundController` | `IvrInboundModule` |
| `ExportController` | `ExportsModule` |
| `/api/connector/*` | `ConnectorModule` |

## Database connections

| Laravel connection | Nest env group | Usage |
| --- | --- | --- |
| `mysql` | `DB_*` | Users, groups, customers, IVR, configs |
| `voice_server_1` | `DB_*_VOICE` | CDR, queue log, provider prefix |
| `pbx01` | `DB_*_PBX` | PBX config/data |

Use `DatabaseService.query(connection, sql, params)` while migrating raw Laravel queries.

```ts
await this.database.query('voice', 'select * from cdr where calldate >= :startDate', {
  startDate,
});
```

## Recommended migration order

1. Auth login/JWT.
2. `GET /api/v1/me`.
3. User type CRUD.
4. Groups basic CRUD.
5. Users.
6. Customers.
7. CDR reports.
8. Queue log reports.
9. IVR inbound.
10. Export/download.

## Endpoint behavior in scaffold

Most routes currently call `MigrationStubService.notMigrated()` and return:

```json
{
  "success": false,
  "code": "NOT_MIGRATED",
  "message": "Endpoint is scaffolded and waiting for Laravel logic migration.",
  "laravel": "Controller@action"
}
```

Replace the stub call with service logic when migrating each endpoint.
