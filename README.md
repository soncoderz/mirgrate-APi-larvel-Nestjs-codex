# MASVN Contact Popup Backend - NestJS Migration Scaffold

Project NestJS nay dung de migrate API tu Laravel project:

`D:\Thuc Tap\PHP\masvn-contactpopup-backend`

Muc tieu la giu nguyen route contract chinh (`/api/v1` va `/api/connector`) de frontend/Postman hien tai co the dung lai trong qua trinh migrate tung endpoint.

## Trang thai hien tai

- NestJS app da co module theo domain: `auth`, `users`, `groups`, `customers`, `cdr`, `queue-logs`, `ivr-inbound`, `user-types`, `exports`, `connector`.
- Da cau hinh `DatabaseModule` voi 3 MySQL connection tuong ung Laravel: main DB, `voice_server_1`, `pbx01`.
- Da co `JwtAuthGuard` va `ConnectorGuard` de thay `jwt.auth` va `jwt.or.header`.
- Cac route Laravel quan trong da duoc scaffold; endpoint chua migrate that se tra `501 NOT_MIGRATED`.
- `GET /api/v1/hello2` da tra response that giong Laravel.
- Lan cap nhat migration gan nhat: UserType CRUD, Groups read API, Users JWT read/log API va connector reuse da build pass ngay 2026-05-26.

## 10.2. Auth/User public API

Status legend: `DONE` = da co logic that va build pass; `PARTIAL` = da co logic chinh nhung con thieu side effect/parity; `TODO` = con `NOT_MIGRATED`; `MISSING_SOURCE` = route Laravel tro toi method khong thay trong source hien tai.

| Auth | Method | Endpoint | Controller/action | Status | Ghi chu |
| --- | --- | --- | --- | --- | --- |
| Public | POST | `/api/v1/forgotPassword` | `UsersController@forgotPassword` | PARTIAL | Da update `remember_token`; chua migrate gui mail template `mail.forgotPassword`. |
| Public | POST | `/api/v1/checkToken` | `UsersController@me` | DONE | Verify Bearer/body token, tra message/code tuong tu Laravel `me`. |
| Public | POST | `/api/v1/checkRecaptcha` | `UsersController@checkRecaptcha` | DONE | Goi Google siteverify; co `RECAPTCHA_SECRET` env fallback. |
| Public | POST | `/api/v1/changePasswordForgot` | `UsersController@changePasswordForgot` | DONE | Kiem tra email/token va update password bcrypt. |
| Public | POST | `/api/v1/getUserToken` | `UsersController@getUserToken` | DONE | Tra `success.token` va `expried_date` theo contract cu. |
| Public | POST | `/api/v1/login` | `UsersController@login` | DONE | Login, JWT, user log, lastLogin/isOnline, group/privilege/queue data. |
| Public | POST | `/api/v1/loginv2` | `UsersController@loginv3` | MISSING_SOURCE | `loginv3` khong co trong `UsersController.php`; NestJS van tra `NOT_MIGRATED`. |
| Public | POST | `/api/v1/loginExternal` | `UsersController@loginExternal` | DONE | Ho tro login bang email/username+password hoac token, tra user external + group secret. |
| Public | POST | `/api/v1/logout` | `UsersController@logout` | DONE | Update `users_log`, `remember_token`, `isOnline` gan Laravel. |
| Public | POST | `/api/v1/logoutv2` | `UsersController@logoutv2` | MISSING_SOURCE | `logoutv2` khong co trong `UsersController.php`; NestJS van tra `NOT_MIGRATED`. |
| Public | POST | `/api/v1/addUserAsCompany` | `UsersController@addUserAsCompany` | PARTIAL | Tao group/user/default `user_module`; repo thieu `storage/group_setting/file.txt`, avatar upload va demo customer template co fallback. |
| Public | POST | `/api/v1/addUserByExcel` | `UsersController@addUserByExcel` | DONE | Laravel hien tai chi `return 1`; NestJS giu response nay. |
| Public | POST | `/api/v1/resetPassword` | `UsersController@resetPassword` | DONE | Kiem tra old password va update `password`, `firstLogin=0`. |

## 10.3. CDR public API

| Auth | Method | Endpoint | Controller/action | Status | Ghi chu |
| --- | --- | --- | --- | --- | --- |
| Public | POST | `/api/v1/cdr/getCalls` | `CdrController@getCalls` | PARTIAL | Da migrate query CDR chinh, filter co ban, totals va pagination; chua enrich customer/user display va export. |
| Public | POST | `/api/v1/cdr/getStaticCalls` | `CdrController@getStaticCalls` | PARTIAL | Da migrate totals va groupByExt co ban tren `cdr`/`cdr_monthly`. |
| Public | POST | `/api/v1/cdr/getStaticCallsv2` | `CdrController@getStaticCallsv2` | PARTIAL | Dang alias qua `getStaticCalls`; Laravel source goi model method `getStaticCallsv2` nhung khong thay trong `Voice_server_1\CdrModel.php`. |
| Public | POST | `/api/v1/cdr/exportExcelv2` | `CdrController@exportExcelv2` | TODO | Con `NOT_MIGRATED`; can bo sung export file/FastExcel/storage. |

## 10.4. CDR JWT API

| Auth | Method | Endpoint | Controller/action | Status | Ghi chu |
| --- | --- | --- | --- | --- | --- |
| JWT | POST | `/api/v1/cdr/getCallsLog` | `CdrController@getCallsLog` | PARTIAL | Da migrate query log co ban; con can verify DB function `convertRecordingFile` va permission theo group. |
| JWT | POST | `/api/v1/cdr/getStaticCallsLog` | `CdrController@getStaticCalls` | PARTIAL | Dang dung lai `getStaticCalls`. |
| JWT | POST | `/api/v1/cdr/reportByYear` | `CdrController@reportByYear` | PARTIAL | Da migrate thong ke 12 thang co ban. |
| JWT | POST | `/api/v1/cdr/getCallDetail` | `CdrController@getCallDetail` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/getStaticCallDetail` | `CdrController@getStaticCallDetail` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/getVoiceBoxCalls` | `CdrController@getVoiceBoxCalls` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/getPostmanCalls` | `CdrController@getPostmanCalls` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/getStaticPostmanCalls` | `CdrController@getStaticPostmanCalls` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/reportAnsweredOutbound` | `CdrController@reportAnsweredOutbound` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/reportAnsweredInbound` | `CdrController@reportAnsweredInbound` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/reportAnsweredInboundDetail` | `CdrController@reportAnsweredInboundDetail` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/searchExtensions` | `CdrController@searchExtensions` | PARTIAL | Da migrate search/pagination co ban. |
| JWT | POST | `/api/v1/cdr/reportSummaryCalls` | `CdrController@reportSummaryCalls` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/getCSATSummary` | `CdrController@getCSATSummary` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/getCSATDetail` | `CdrController@getCSATDetail` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/reportOutboundByAgents` | `CdrController@reportOutboundByAgents` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/reportOutboundByDates` | `CdrController@reportOutboundByDates` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/reportBilling` | `CdrController@reportBilling` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/reportSummaryAgentCallInOut` | `CdrController@reportSummaryAgentCallInOut` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/getFavouriteCalls` | `CdrController@getFavouriteCallsv2` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/reportInOut` | `CdrController@reportInOut` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/getCSATSummaryv2` | `CdrController@getCSATSummaryv2` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/getCSATDetailv2` | `CdrController@getCSATDetailv2` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/exportExcelv3` | `CdrController@exportExcelv3` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/exportExcelByFastExcel` | `CdrController@exportExcelByFastExcel` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/getCallsOvertime` | `CdrController@getCallsOvertime` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/getProviderPrefix` | `CdrController@getProviderPrefix` | PARTIAL | Da query `provider_prefix_rate` va `cdr_billing`; can verify connector DB dynamic. |
| JWT | POST | `/api/v1/cdr/reportDepartment` | `CdrController@reportDepartment` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/getQueuePerformance` | `CdrController@getQueuePerformance` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/getIntervalTrend` | `CdrController@getIntervalTrend` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/getAgentPerformance` | `CdrController@getAgentPerformance` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/getAgentStatus` | `CdrController@getAgentStatus` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/reportBillingRate` | `CdrController@reportBillingRate` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/reportCallZCC` | `CdrController@reportCallZCC` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/transferDataToHistory` | `CdrController@transferDataToHistory` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/exportBilling` | `CdrController@exportBilling` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/exportExcelData` | `CdrController@exportExcelData` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/exportExcelFile` | `CdrController@exportExcelFile` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/reportDidSummary` | `CdrController@reportDidSummary` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/reportDidByCallLength` | `CdrController@reportDidByCallLength` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/reportAgentSummary` | `CdrController@reportAgentSummary` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/cdr/exportExcelReportKPI` | `CdrController@exportExcelReportKPI` | TODO | Con `NOT_MIGRATED`. |

## 10.5. Groups API

| Auth | Method | Endpoint | Controller/action | Status | Ghi chu |
| --- | --- | --- | --- | --- | --- |
| Public | GET | `/api/v1/groupBySecret/{secret?}` | `GroupsController@getGroupBySecret` | DONE | Query group theo `secret`, hidden password/secret. |
| Public | GET | `/api/v1/getExtensionQueueBySecret/{secret?}` | `GroupsController@getExtensionQueueBySecret` | DONE | Lay extension/queue theo group secret. |
| Public | GET | `/api/v1/getQueueBySecret/{secret?}` | `GroupsController@getQueueBySecret` | DONE | Lay danh sach queue theo group secret. |
| Public | POST | `/api/v1/addExtensionByGroup` | `GroupsController@addExtensionByGroup` | TODO | Con `NOT_MIGRATED`. |
| Public | GET | `/api/v1/getExtensionNameBySecret/{secret?}` | `GroupsController@getExtensionNameBySecret` | DONE | Map extension -> ten user. |
| Public | GET | `/api/v1/files/cronjobScanFileDownload` | `GroupsController@cronjobScanFileDownload` | TODO | Con `NOT_MIGRATED`. |
| Public | GET | `/api/v1/cronjobDailyLogoutQueuePDS` | `GroupsController@cronjobDailyLogoutQueuePDS` | TODO | Con `NOT_MIGRATED`. |
| Public | GET | `/api/v1/cronjobReportSummaryHalfDay` | `GroupsController@cronjobReportSummaryHalfDay` | TODO | Con `NOT_MIGRATED`. |
| Public | GET | `/api/v1/scanUpdateCauseCode` | `GroupsController@scanUpdateCauseCode` | TODO | Con `NOT_MIGRATED`. |
| JWT | GET | `/api/v1/readConfigModules` | `GroupsController@readConfigModules` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/writeConfigModules` | `GroupsController@writeConfigModules` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/groupsWithPage` | `GroupsController@getGroupsWithPage` | PARTIAL | Da migrate pagination/filter co ban. |
| JWT | POST | `/api/v1/groupsWithPagev2` | `GroupsController@getGroupsWithPagev2` | PARTIAL | Dang dung lai `getGroupsWithPage`. |
| JWT | POST | `/api/v1/groupsWithPagev3` | `GroupsController@getGroupsWithPagev3` | PARTIAL | Dang dung lai `getGroupsWithPage`. |
| JWT | POST | `/api/v1/getGroupInfov2` | `GroupsController@getGroupInfov2` | TODO | Con `NOT_MIGRATED`. |
| JWT | GET | `/api/v1/groups` | `GroupsController@getGroups` | DONE | Lay group active/publish. |
| JWT | GET | `/api/v1/group/{groupId}` | `GroupsController@getGroup` | DONE | Lay chi tiet group theo id. |
| JWT | POST | `/api/v1/addGrouphotline` | `GroupsController@addGrouphotline` | TODO | Con `NOT_MIGRATED`. |
| JWT | GET | `/api/v1/getHotline/{groupId?}` | `GroupsController@getHotline` | PARTIAL | Query hotline/extension co ban. |
| JWT | POST | `/api/v1/addGroup` | `GroupsController@addGroup` | TODO | Con `NOT_MIGRATED`. |
| JWT | PUT | `/api/v1/updateGroup/{groupId}` | `GroupsController@updateGroup` | TODO | Con `NOT_MIGRATED`. |
| JWT | GET | `/api/v1/getExtensionByGroup/{groupId}` | `GroupsController@getExtensionByGroup` | PARTIAL | Dang lay extension tu hotline. |
| JWT | POST | `/api/v1/updatewebhook` | `GroupsController@updateWebhook` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/updateConfigSMS` | `GroupsController@updateConfigSMS` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/updateConfigDashboard` | `GroupsController@updateConfigDashboard` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/duplicateGroup` | `GroupsController@duplicateGroup` | TODO | Con `NOT_MIGRATED`. |
| JWT | DELETE | `/api/v1/deleteGroup/{id}` | `GroupsController@deleteGroup` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/deleteGroups` | `GroupsController@deleteGroups` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/deleteGroupHotline` | `GroupsController@deleteGroupHotline` | TODO | Con `NOT_MIGRATED`. |
| JWT | GET | `/api/v1/getUserModules/{groupId?}` | `GroupsController@getUserModules` | DONE | Lay `user_module` theo group/default. |
| JWT | GET | `/api/v1/duplicateModule/{groupId}/{groupIdTo}` | `GroupsController@duplicateModule` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/addUserModules` | `GroupsController@addUserModules` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/updateCampaignProcess` | `GroupsController@updateCampaignProcess` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/getDepartments` | `GroupsController@getDepartmentsWithPage` | PARTIAL | Da migrate list/pagination/filter department co ban. |
| JWT | POST | `/api/v1/deleteDepartment` | `GroupsController@deleteDepartment` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/getExtensionsDepartment` | `GroupsController@getExtensionsDepartment` | DONE | Lay users/extension trong department/group. |
| JWT | POST | `/api/v1/addDepartment` | `GroupsController@addDepartment` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/updateDepartment` | `GroupsController@updateDepartment` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/updateExtDepartment` | `GroupsController@updateExtDepartment` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/updateDepartmentUser` | `GroupsController@updateDepartmentUser` | TODO | Con `NOT_MIGRATED`. |
| JWT | GET | `/api/v1/reason/getList/{groupId}` | `GroupsController@getListReason` | DONE | Lay danh sach reason theo group. |
| JWT | POST | `/api/v1/getListDownload` | `GroupsController@getListDownload` | TODO | Con `NOT_MIGRATED`. |
| JWT | GET | `/api/v1/getUserModulesSort` | `GroupsController@getUserModulesSort` | DONE | Lay module sort/default. |

## 10.6. Users JWT API

| Auth | Method | Endpoint | Controller/action | Status | Ghi chu |
| --- | --- | --- | --- | --- | --- |
| JWT | GET | `/api/v1/me` | `UsersController@me` | DONE | Tra user hien tai tu JWT. |
| JWT | POST | `/api/v1/users` | `UsersController@getUsers` | PARTIAL | Da migrate list/filter/pagination co ban. |
| JWT | POST | `/api/v1/usersByRole` | `UsersController@getUsersByRole` | PARTIAL | Da migrate filter role/group co ban. |
| JWT | POST | `/api/v1/usersByExt` | `UsersController@getUserInfoByExtension` | DONE | Lay user theo extension/secret/group. |
| JWT | GET | `/api/v1/user/{id}` | `UsersController@getUserByID` | PARTIAL | Da query user co ban va sanitize password. |
| JWT | POST | `/api/v1/updateUser` | `UsersController@updateUser` | PARTIAL | Da update cac field chinh; can verify upload/avatar/side effect. |
| JWT | POST | `/api/v1/addUserAsMemberOfCompany` | `UsersController@addUserAsMemberOfCompany` | PARTIAL | Da tao member co ban; can verify privilege/side effect. |
| JWT | POST | `/api/v1/getUsersByGroupId` | `UsersController@getUsersByGroupId` | DONE | Lay agent active theo group. |
| JWT | POST | `/api/v1/getUserLogs` | `UsersController@getUserLogs` | PARTIAL | Da migrate list log, search, sort, pagination; can toi uu N+1 user lookup. |
| JWT | POST | `/api/v1/deleteUserLog` | `UsersController@deleteUserLog` | DONE | Xoa log theo list id. |
| JWT | GET | `/api/v1/getuserLogsByGroupId/{groupId}` | `UsersController@getuserLogsByGroupId` | DONE | Lay log theo group id. |
| JWT | POST | `/api/v1/updateUserInfoByField` | `UsersController@updateUserInfoByField` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/getUserNameByAgentsView` | `UsersController@getUserNameByAgentsView` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/getUserModuleShow` | `UsersController@getUserModuleShow` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/getHistory` | `UsersController@getHistory` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/duplicatePrivilege` | `UsersController@duplicatePrivilege` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/exportPrivilege` | `UsersController@exportPrivilege` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/unsetUserAvatar` | `UsersController@unsetUserAvatar` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/getConfigTrunkPDS` | `UsersController@getConfigTrunkPDS` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/insertConfigTrunkPDS` | `UsersController@insertConfigTrunkPDS` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/updateConfigTrunkPDS` | `UsersController@updateConfigTrunkPDS` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/deleteConfigTrunkPDS` | `UsersController@deleteConfigTrunkPDS` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/getBlackList` | `UsersController@getBlackList` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/insertBlackList` | `UsersController@insertBlackList` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/updateBlackList` | `UsersController@updateBlackList` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/deleteBlackList` | `UsersController@deleteBlackList` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/importBlackList` | `UsersController@importBlackList` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/getUserTeam` | `UsersController@getUserTeam` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/UpsertUserTeam` | `UsersController@UpsertUserTeam` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/deleteTeam` | `UsersController@deleteTeam` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/deleteUser` | `UsersController@removeUser` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/deleteUsers` | `UsersController@removeUsers` | TODO | Con `NOT_MIGRATED`. |
| JWT | GET | `/api/v1/duplicateUser/{id}` | `UsersController@duplicateUser` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/logoutUserManual` | `UsersController@logoutUserManual` | TODO | Con `NOT_MIGRATED`. |
| JWT | POST | `/api/v1/exportUsers` | `UsersController@exportUsers` | TODO | Con `NOT_MIGRATED`. |

## 10.7. UserType API

| Auth | Method | Endpoint | Controller/action | Status | Ghi chu |
| --- | --- | --- | --- | --- | --- |
| JWT | GET | `/api/v1/userType/{id}` | `UserTypeController@getUserType` | DONE | Query `user_types` theo id. |
| JWT | POST | `/api/v1/userTypesWithPage` | `UserTypeController@getUserTypesWithPage` | DONE | Pagination/filter/search. |
| JWT | GET | `/api/v1/userTypes` | `UserTypeController@getUserTypes` | DONE | Lay list user type active. |
| JWT | POST | `/api/v1/insertUserType` | `UserTypeController@insertUserType` | DONE | Tao user type va privilege trong transaction. |
| JWT | PUT | `/api/v1/updateUserType/{id}` | `UserTypeController@updateUserType` | DONE | Update user type va replace privilege. |
| JWT | DELETE | `/api/v1/deleteUserType/{id}` | `UserTypeController@deleteUserType` | DONE | Soft delete status `trash`. |
| JWT | POST | `/api/v1/deleteUserTypes` | `UserTypeController@deleteUserTypes` | DONE | Soft delete nhieu id. |

## 10.8. Cac API con lai

| Nhom | Route trong Laravel | Status | Ghi chu |
| --- | --- | --- | --- |
| QueueLog v1 | `/api/v1/queuelog/reportUnAnsweredByQueues`, `exportExcelv2`, `getQueueLogMissCall`, `getInboundCalls`, `updateNoAnswerQueueLog` | TODO | Da scaffold controller, tat ca con `NOT_MIGRATED`. |
| Customers JWT | Toan bo block `CustomersController` trong `routes/api.php` | MISSING_SOURCE | Repo Laravel hien tai khong co `CustomersController.php`; NestJS giu route contract va tra `NOT_MIGRATED`. |
| IVR Inbound JWT | Toan bo `/api/v1/ivr_inbound/*` trong `routes/api.php` | TODO | Da scaffold dynamic route, con `NOT_MIGRATED`. |
| Export public | `/api/v1/export/{fileName}`, `/api/v1/exportExample/{type}` | TODO | Con `NOT_MIGRATED`; can map storage/export sample file. |
| Connector | `/api/connector/groupBySecret`, `usersByExt`, `cdr/getStaticCalls`, `cdr/getCalls` | PARTIAL | Da reuse Groups/Users/CDR service; QueueLog connector con `NOT_MIGRATED`. |
| Connector QueueLog | Toan bo `/api/connector/queuelog/*` | TODO | Da scaffold dynamic route/action map, chua migrate query report. |

## Cai dat

```bash
npm install
copy .env.example .env
npm run start:dev
```

Mac dinh app chay tai:

```text
http://localhost:3002/api
```

Vi du test nhanh:

```bash
curl http://localhost:3002/api/v1/hello2
```

## Cau hinh

Project NestJS hien khong tao folder `config/` rieng nhu Laravel. Cau hinh duoc doc qua `@nestjs/config` trong `src/app.module.ts`, uu tien file `.env.local` roi den `.env`.

Mapping chinh:

| Laravel config | NestJS hien tai | Ghi chu |
| --- | --- | --- |
| `config/database.php` | `.env` + `src/config/database.module.ts` | 3 pool MySQL: `main`, `voice`, `pbx`. |
| `config/app.php` / route prefix | `API_PREFIX`, `PORT`, `CORS_ORIGIN` trong `.env` + `src/main.ts` | Mac dinh prefix la `/api`, port `3002`. |
| `config/jwt.php` hoac env JWT | `JWT_SECRET`, `JWT_EXPIRES_IN`, `JWT_ALLOW_UNAUTHENTICATED` | Dung cho `JwtAuthGuard` va token auth/user. |
| `JwtOrHeader.php` middleware | `CONNECTOR_ALLOW_UNAUTHENTICATED`, `CONNECTOR_TOKEN` + `ConnectorGuard` | Dang giu parity Laravel bang `CONNECTOR_ALLOW_UNAUTHENTICATED=true`. |
| `config/services.php` | Chua tach module config rieng | Hien moi can `RECAPTCHA_SECRET`; mail/S3/slack chua migrate. |
| `config/session.php` | Khong dung session server-side | API dang JWT/stateless, chua migrate session database/cookie cua Laravel. |

Bien moi truong can dien tuong ung:

```text
DB_HOST / DB_PORT / DB_DATABASE / DB_USERNAME / DB_PASSWORD
DB_HOST_VOICE / DB_PORT_VOICE / DB_DATABASE_VOICE / DB_USERNAME_VOICE / DB_PASSWORD_VOICE
DB_HOST_PBX / DB_PORT_PBX / DB_DATABASE_PBX / DB_USERNAME_PBX / DB_PASSWORD_PBX
JWT_SECRET
RECAPTCHA_SECRET
CONNECTOR_TOKEN
EXPORT_STORAGE_PATH
```

Folder `src/config` hien dang chua `DatabaseModule`, `DatabaseService` va provider tao MySQL pool. Neu sau nay can tach config theo domain, co the them `src/config/*.config.ts` va import vao `ConfigModule.forRoot({ load: [...] })`.

## Cau truc

```text
src/
  app.module.ts
  main.ts
  common/
    decorators/
    filters/
    guards/
    services/
  config/
    database.module.ts
    database.service.ts
    database.tokens.ts
    database.types.ts
    mysql-pool.provider.ts
  modules/
    auth/
    users/
    groups/
    customers/
    cdr/
    queue-logs/
    ivr-inbound/
    user-types/
    exports/
    connector/
docs/
  migration-notes.md
```

## Cach migrate mot endpoint

1. Mo route tuong ung trong Laravel `routes/api.php`.
2. Doc method trong controller Laravel, vi du `UsersController@login`.
3. Doc model/helper/query lien quan.
4. Tao DTO trong module NestJS neu request body can validate.
5. Chuyen logic vao service/repository cua module.
6. Giu nguyen response JSON neu frontend dang phu thuoc.
7. Test song song Laravel va NestJS bang Postman.

## Ghi chu tu source Laravel

- Laravel source dang import `CustomersController`, nhung file `app/Http/Controllers/Managers/CustomersController.php` khong ton tai trong repo hien tai. Scaffold NestJS van tao `CustomersModule` theo route contract.
- Mot so route trong `GroupsController` tro toi method khong tim thay trong source hien tai, vi du nhom cronjob public. Scaffold van giu route de xu ly khi co source day du.
- `UsersController@loginv3` va `UsersController@logoutv2` duoc khai bao trong `routes/api.php` nhung khong co method trong `UsersController.php` hien tai.
- `storage/group_setting/file.txt` ma Laravel dung trong `addUserAsCompany` khong co trong repo hien tai; NestJS dang fallback bang default rows trong `user_module`.
- `JwtOrHeader.php` cua Laravel hien cho request di tiep ke ca khi khong co JWT/header. Trong `.env.example`, `CONNECTOR_ALLOW_UNAUTHENTICATED=true` duoc dat de giu parity khi migrate; nen doi thanh `false` khi siet bao mat.
