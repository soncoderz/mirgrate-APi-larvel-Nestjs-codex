# Laravel to NestJS API Migration Plan

## Muc tieu

Chuyen tung API tu `masvn-contactpopup-backend` Laravel sang project NestJS nay, giu hanh vi response, validation, auth, query database va side effect gan nhat voi Laravel de frontend/Postman hien tai co the dung lai.

## Rule chinh

Moi API migrate phai duoc doi chieu theo Laravel controller goc truoc khi code NestJS. Khong chi tao route stub; API chi duoc xem la "done" khi da co service xu ly that, validate input, query/update dung bang, response dung format cu, va da test bang HTTP request.

## Quy trinh migrate 1 API

1. Xac dinh route Laravel
   - Doc `routes/api.php`.
   - Ghi ro method, path, controller, middleware.
   - Vi du: `POST /v1/users -> UsersController@getUsers`.

2. Doc controller Laravel
   - Lay logic chinh trong method goc.
   - Ghi lai validation, error message, HTTP code.
   - Ghi lai cac bang database duoc doc/ghi.
   - Ghi lai helper/model/job/event duoc goi.

3. Kiem tra schema database
   - Doi chieu column trong file SQL dump hoac database local.
   - Neu ten bang trung keyword MySQL nhu `groups`, phai dung backtick hoac alias.
   - Khong doan column neu co the kiem tra schema.

4. Thiet ke vi tri code NestJS
   - Controller chi nhan request va goi service.
   - Service chua business logic va database query.
   - DTO dung cho input co format on dinh.
   - Helper dung chung dat trong `common` neu duoc dung boi nhieu module.

5. Implement route
   - Giu path theo Laravel: `/api/v1/...`.
   - POST nen dung `@HttpCode(200)` neu Laravel tra `200`.
   - Route can login phai dung `JwtAuthGuard`.
   - Dung parameterized query, khong noi string user input vao SQL.

6. Implement response compatibility
   - Giu key response cu: `success`, `error`, `errors`, `message`, `code`, pagination keys.
   - Giu HTTP code cu: `200`, `401`, `406`, `500` neu Laravel dang dung nhu vay.
   - Password/token/secret khong tra ra response neu Laravel da an.

7. Xu ly side effect
   - Neu Laravel co ghi log, update `lastLogin`, `isOnline`, `users_log`, `data_history`, NestJS cung phai lam.
   - Neu co upload file, export file, queue/job, websocket, cron thi danh dau rieng neu chua migrate duoc ngay.

8. Test toi thieu
   - `npm run build` phai pass.
   - Test unauthenticated request neu route can auth.
   - Test validation fail.
   - Test success case doc du lieu.
   - Voi API ghi database, test bang payload an toan hoac database dev.

9. Cap nhat trang thai migration
   - API da migrate that thi xoa khoi danh sach `NOT_MIGRATED`.
   - Ghi endpoint da xong, endpoint con stub, va caveat neu co.

## Definition of Done

Mot API chi duoc danh dau xong khi dat tat ca dieu kien:

- Route NestJS trung method/path voi Laravel.
- Controller khong con tra `notMigrated`.
- Service co logic that.
- Auth/permission gan dung middleware Laravel.
- Validation va error response gan dung Laravel.
- Query dung bang/column trong DB hien tai.
- Response success gan dung Laravel.
- `npm run build` pass.
- Da goi thu endpoint qua HTTP va ghi nhan ket qua.

## Thu tu uu tien migrate

1. Auth va user core
   - Login, logout, me, users, user detail, add/update/delete user.

2. Group va permission
   - Groups, group hotline, user modules, privileges, departments.

3. Customer core
   - Customer list, detail, add, update, delete, tags, custom fields.

4. Call/CDR/Queue log
   - CDR report, queue log report, static calls, export.

5. Import/export/file APIs
   - Excel import, export file, template file, upload avatar.

6. Connector/external APIs
   - Connector routes, webhook, external login, Salesforce/Zalo/other integrations.

7. Background behavior
   - Jobs, cron, events, websocket, side effects not visible in basic HTTP response.

## Migration log format

Dung format nay sau moi dot migrate:

```text
DONE:
- METHOD /api/v1/path -> Controller.method

PARTIAL:
- METHOD /api/v1/path -> thieu upload/job/permission/export...

TODO:
- METHOD /api/v1/path -> van NOT_MIGRATED

TESTED:
- npm run build
- HTTP request: status/result
```

## Cac loi can tranh

- Chi tao controller route nhung service van stub.
- Doi format response lam frontend cu bi loi.
- Quen global prefix `api`, dan toi test sai URL.
- Dung `201 Created` mac dinh cho POST trong khi Laravel tra `200`.
- Noi SQL bang string user input.
- Bo qua side effect nhu log dang nhap, lich su thay doi, trang thai online.
- Sua database/schema khi chua can thiet cho migration.
