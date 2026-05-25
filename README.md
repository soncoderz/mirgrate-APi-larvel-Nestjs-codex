# MASVN Contact Popup Backend - NestJS Migration Scaffold

Dự án này là scaffold NestJS để migrate API từ Laravel project:

`D:\Thuc Tap\PHP\masvn-contactpopup-backend`

Mục tiêu trước mắt là giữ nguyên contract route chính (`/api/v1` và `/api/connector`) để migrate từng endpoint theo nhóm mà frontend/Postman ít phải đổi.

## Trạng thái hiện tại

- NestJS app đã có module theo domain: `auth`, `users`, `groups`, `customers`, `cdr`, `queue-logs`, `ivr-inbound`, `user-types`, `exports`, `connector`.
- Đã cấu hình `DatabaseModule` với 3 MySQL connection tương ứng Laravel: main DB, `voice_server_1`, `pbx01`.
- Đã có `JwtAuthGuard` và `ConnectorGuard` để thay thế `jwt.auth` và `jwt.or.header`.
- Các route Laravel quan trọng đã được scaffold. Hầu hết endpoint đang trả `501 NOT_MIGRATED` để bạn thay logic Laravel vào service tương ứng.
- `GET /api/v1/hello2` đã trả response thật giống Laravel.

## Cài đặt

```bash
npm install
copy .env.example .env
npm run start:dev
```

Mặc định app chạy tại:

```text
http://localhost:3000/api
```

Ví dụ test nhanh:

```bash
curl http://localhost:3000/api/v1/hello2
```

## Cấu trúc

```text
src/
  app.module.ts
  main.ts
  common/
    decorators/
    filters/
    guards/
    services/
  database/
    database.module.ts
    database.service.ts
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

## Cách migrate một endpoint

1. Mở route tương ứng trong Laravel `routes/api.php`.
2. Đọc method trong controller Laravel, ví dụ `UsersController@login`.
3. Đọc model/helper/query liên quan.
4. Tạo DTO trong module NestJS nếu request body cần validate.
5. Chuyển logic vào service/repository của module.
6. Giữ nguyên response JSON nếu frontend đang phụ thuộc.
7. Test song song Laravel và NestJS bằng Postman.

## Ghi chú từ source Laravel

- Laravel source đang import `CustomersController`, nhưng file `app/Http/Controllers/Managers/CustomersController.php` không tồn tại trong repo hiện tại. Scaffold NestJS vẫn tạo `CustomersModule` theo route contract.
- Một số route trong `GroupsController` trỏ tới method không tìm thấy trong source hiện tại, ví dụ nhóm cronjob public. Scaffold vẫn giữ route để bạn xử lý khi có source đầy đủ.
- `JwtOrHeader.php` của Laravel hiện cho request đi tiếp kể cả khi không có JWT/header. Trong `.env.example`, `CONNECTOR_ALLOW_UNAUTHENTICATED=true` được đặt để giữ parity khi migrate; nên đổi thành `false` khi siết bảo mật.
