import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Request } from 'express';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { DatabaseService } from '../../database/database.service';

type DbRow = RowDataPacket & Record<string, any>;

type AuthPayload = {
  sub?: number;
  id?: number;
  email?: string;
  role?: string;
  groupId?: number;
  typeId?: number;
};

const USER_SAFE_SELECT = `
  id,userCode,firstName,lastName,mobile,phone,avatar,email,typeId,groupId,
  lastLogin,loginType,status,address,extension,extensions_view,agents_view,
  queues,queues_config,note,role,isOnline,created_at,created_by,updated_at,
  updated_by,trashed_at,trashed_by,departmentId,queueDynamic,config,
  time_auto_resume,groups_view,firstLogin,is_verify,is_salesforce,lock_time,
  otherId,otherEmail,google2fa_secret,is_google2fa
`;

const USER_MUTABLE_COLUMNS = new Set([
  'firstName',
  'lastName',
  'userCode',
  'status',
  'mobile',
  'phone',
  'email',
  'address',
  'note',
  'role',
  'groupId',
  'extension',
  'extensions_view',
  'departmentId',
  'queues',
  'typeId',
  'otherId',
  'otherEmail',
  'firstLogin',
  'is_google2fa',
  'queueDynamic',
  'config',
  'time_auto_resume',
  'groups_view',
]);

@Injectable()
export class UsersService {
  constructor(
    private readonly database: DatabaseService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async login(body: Record<string, any>, request: Request) {
    const email = String(body.email ?? '').trim();
    const password = String(body.password ?? '');
    const clientIp = this.getClientIp(request);

    if (!email || !password) {
      this.throwError(
        {
          info: 'Tên đăng nhập hoặc mật khẩu không chính xác.',
          alias: 'Error_Invalid_Account',
        },
        HttpStatus.NOT_ACCEPTABLE,
        'Invalid parameters',
      );
    }

    const user = await this.findUserByEmail(email);
    if (!user) {
      await this.insertUserLog({
        username: email,
        password,
        ip_address: clientIp,
        status: 'fail',
        sign_in_time: this.unixNow(),
      });
      await this.handleLoginFail(email, clientIp);
    }

    const passwordMatches = await bcrypt.compare(
      password,
      this.normalizeBcryptHash(user.password),
    );
    if (!passwordMatches) {
      await this.insertUserLog({
        username: email,
        password,
        ip_address: clientIp,
        status: 'fail',
        sign_in_time: this.unixNow(),
      });
      await this.handleInvalidPassword(email);
    }

    if (user.status !== 'active') {
      await this.insertUserLog({
        username: email,
        password,
        ip_address: clientIp,
        status: 'fail',
      });
      this.throwLockedAccount();
    }

    const group = await this.getGroupForLogin(user.groupId);
    if (group?.status === 'lock') {
      this.throwLockedAccount();
    }

    const token = await this.signUserToken(user, Boolean(body.remember_token));

    const userLog = await this.insertUserLog({
      username: email,
      password,
      ip_address: clientIp,
      groupid: user.groupId,
      status: 'sign-in',
      sign_in_time: this.unixNow(),
    });

    await this.database.pool('main').execute<ResultSetHeader>(
      'UPDATE users SET lastLogin = ?, isOnline = 1 WHERE id = ?',
      [this.nowSql(), user.id],
    );

    const currentUser = await this.findUserById(user.id, false);
    const privileges = await this.getUserPermissions(user.typeId);
    const [queueName, agentsView] = await this.getQueueAndAgents(currentUser);
    const groupHotline = await this.getGroupHotline(user.groupId);

    if (group) {
      group.socket_url = this.config.get<string>('SOCKET_URL') ?? group.socket_url;
      group.recording_url =
        this.config.get<string>('RECORDING_URL') ?? group.recording_url;
    }

    return {
      success: {
        token,
        user: this.sanitizeUser(currentUser),
        group,
        group_hotline: groupHotline,
        privilege: privileges,
        user_log: userLog,
        queue_name: queueName,
        agents_view: agentsView,
      },
    };
  }

  async logout(body: Record<string, any>, request: Request) {
    const token = this.extractBearerToken(request.headers.authorization);
    if (!token) {
      throw new HttpException(
        { error: 'Token không tồn tại' },
        HttpStatus.BAD_REQUEST,
      );
    }

    let payload: AuthPayload | undefined;
    try {
      payload = await this.jwt.verifyAsync<AuthPayload>(token, {
        secret: this.jwtSecret(),
      });
    } catch {
      return {
        message: 'Không thể đăng xuất, token có thể đã hết hạn',
      };
    }

    const logId = Number(body.id);
    if (Number.isFinite(logId) && logId > 0) {
      const log = await this.findUserLogById(logId);
      if (log?.status === 'sign-in') {
        await this.database.pool('main').execute<ResultSetHeader>(
          'UPDATE users_log SET status = ?, sign_out_time = ?, updated_at = ? WHERE id = ?',
          ['sign-out', this.unixNow(), this.nowSql(), logId],
        );
      }
    }

    const userId = Number(payload.sub ?? payload.id);
    if (Number.isFinite(userId) && userId > 0) {
      await this.database.pool('main').execute<ResultSetHeader>(
        'UPDATE users SET remember_token = NULL, isOnline = 0 WHERE id = ?',
        [userId],
      );
    }

    return { message: 'Logout success', code: 200 };
  }

  async me(payload: AuthPayload | undefined) {
    const user = await this.getCurrentUser(payload);
    if (!user) {
      return { message: 'User not found', code: 401 };
    }

    return { message: 'Success', code: 200 };
  }

  async getUsers(body: Record<string, any>, payload: AuthPayload | undefined) {
    const currentUser = await this.getCurrentUser(payload);
    if (!currentUser) {
      throw new HttpException(
        { success: false, message: 'Unauthorized' },
        HttpStatus.UNAUTHORIZED,
      );
    }

    const where: string[] = ['users.status <> ?'];
    const params: any[] = ['trash'];

    if (currentUser?.role !== 'superadmin') {
      if (body.groupId) {
        where.push('users.groupId = ?');
        params.push(body.groupId);
      } else if (Number(currentUser?.groupId) === 1) {
        where.push('users.id = ?');
        params.push(currentUser.id);
      } else if (currentUser?.groupId) {
        where.push('users.groupId = ?');
        params.push(currentUser.groupId);
      }
    } else if (body.groupId) {
      where.push('users.groupId = ?');
      params.push(body.groupId);
    }

    if (body.departmentId) {
      where.push('users.departmentId = ?');
      params.push(body.departmentId);
    }

    if (body.typeId) {
      where.push('users.typeId = ?');
      params.push(body.typeId);
    }

    if (body.roleId) {
      where.push('users.role = ?');
      params.push(body.roleId);
    }

    if (body.search && !Array.isArray(body.search)) {
      const keyword = `%${String(body.search)}%`;
      where.push(`(
        users.firstName LIKE ? OR users.lastName LIKE ? OR users.email LIKE ?
        OR users.extension LIKE ? OR user_types.name LIKE ? OR users.userCode = ?
      )`);
      params.push(keyword, keyword, keyword, keyword, keyword, String(body.search));
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const perPage = this.normalizePageSize(body.recordsOnPage ?? body.limit ?? 10);
    const currentPage = this.normalizePage(body.page ?? body.current_page ?? 1);
    const offset = (currentPage - 1) * perPage;
    const orderSql = this.buildUserOrderSql(body.sorts);

    const countRows = await this.database.query<DbRow[]>(
      'main',
      `
        SELECT COUNT(*) AS total
        FROM users
        LEFT JOIN user_types ON user_types.id = users.typeId
        ${whereSql}
      `,
      params,
    );
    const total = Number(countRows[0]?.total ?? 0);

    const data = await this.database.query<DbRow[]>(
      'main',
      `
        SELECT
          users.*,
          departments.name AS departmentName,
          user_types.name AS typeName,
          g.groupName,
          qr_code.email AS emailqr,
          (SELECT CONCAT_WS(' ', u2.lastName, u2.firstName) FROM users AS u2 WHERE u2.id = users.created_by) AS created_name,
          (SELECT CONCAT_WS(' ', u2.lastName, u2.firstName) FROM users AS u2 WHERE u2.id = users.updated_by) AS updated_name,
          IF(user_config.is_hotdesk = 1, user_config.is_hotdesk, NULL) AS is_hotdesk,
          IF(user_config.transports IS NOT NULL, user_config.transports, NULL) AS transports,
          IF(user_config.port IS NOT NULL, user_config.port, NULL) AS port,
          users.is_google2fa
        FROM users
        LEFT JOIN departments ON departments.id = users.departmentId
        LEFT JOIN user_types ON user_types.id = users.typeId
        LEFT JOIN \`groups\` AS g ON g.id = users.groupId
        LEFT JOIN qr_code ON qr_code.userId = users.id
        LEFT JOIN user_config ON user_config.userid = users.id
        ${whereSql}
        ${orderSql}
        LIMIT ? OFFSET ?
      `,
      [...params, perPage, offset],
    );

    const sanitizedData = data.map((user) => this.sanitizeUser(user));
    const lastPage = Math.max(Math.ceil(total / perPage), 1);

    return {
      current_page: currentPage,
      data: sanitizedData,
      first_page_url: null,
      from: total === 0 ? null : offset + 1,
      last_page: lastPage,
      last_page_url: null,
      links: [],
      next_page_url: currentPage < lastPage ? null : null,
      path: null,
      per_page: perPage,
      prev_page_url: currentPage > 1 ? null : null,
      to: total === 0 ? null : offset + sanitizedData.length,
      total,
    };
  }

  async getUserByID(id: string) {
    const user = await this.findUserById(Number(id), true);
    if (!user) {
      this.throwError(
        { user_id_not_exist: 'Id của người dùng không tồn tại.' },
        HttpStatus.NOT_ACCEPTABLE,
        'Invalid parameters',
      );
    }

    return this.sanitizeUser(user);
  }

  async updateUser(body: Record<string, any>, payload: AuthPayload | undefined) {
    const userId = Number(body.id);
    if (!Number.isFinite(userId) || userId <= 0) {
      this.throwError(
        { id: 'Id của người dùng không hợp lệ.' },
        HttpStatus.NOT_ACCEPTABLE,
        'Invalid parameters',
      );
    }

    const user = await this.findUserById(userId, false, true);
    if (!user) {
      this.throwError(
        { user_id_not_exist: 'Id của người dùng không tồn tại.' },
        HttpStatus.NOT_ACCEPTABLE,
        'Invalid parameters',
      );
    }

    await this.validateUpdateUser(body, user);

    if (user.status !== 'active' && Number(body.groupId) !== 1 && body.status === 'active') {
      await this.assertGroupHasCapacity(Number(body.groupId ?? user.groupId));
    }

    const currentUser = await this.getCurrentUser(payload);
    const updateColumns: string[] = [];
    const updateParams: any[] = [];

    for (const [key, value] of Object.entries(body)) {
      if (key === 'id' || !USER_MUTABLE_COLUMNS.has(key)) {
        continue;
      }

      if (
        value === null &&
        !['extension', 'extensions_view', 'queues', 'otherId', 'otherEmail', 'is_google2fa'].includes(key)
      ) {
        continue;
      }

      updateColumns.push(`\`${key}\` = ?`);
      updateParams.push(this.emptyStringToNullFor(key, value));
    }

    if (body.password) {
      updateColumns.push('`password` = ?');
      updateParams.push(await bcrypt.hash(String(body.password), 12));
    }

    updateColumns.push('`updated_at` = ?', '`updated_by` = ?');
    updateParams.push(this.nowSql(), currentUser?.id ?? null, userId);

    if (updateColumns.length > 0) {
      await this.database.pool('main').execute<ResultSetHeader>(
        `UPDATE users SET ${updateColumns.join(', ')} WHERE id = ?`,
        updateParams,
      );
    }

    await this.upsertUserConfig(userId, body, currentUser?.id);

    const updatedUser = await this.findUserById(userId, false, true);
    await this.insertUserHistory('update', user, updatedUser, currentUser);

    return {
      success: true,
      user: this.sanitizeUser(updatedUser),
    };
  }

  async addUserAsMemberOfCompany(
    body: Record<string, any>,
    payload: AuthPayload | undefined,
  ) {
    this.validateCreateMember(body);
    await this.assertEmailIsAvailable(String(body.email));

    const group = await this.getGroupById(Number(body.groupId));
    if (!group || group.status === 'trash') {
      this.throwError(
        { group_not_exist: 'Group không tồn tại.' },
        HttpStatus.NOT_ACCEPTABLE,
        'Invalid parameters',
      );
    }

    await this.assertGroupHasCapacity(Number(body.groupId));

    const currentUser = await this.getCurrentUser(payload);
    const now = this.nowSql();
    const userCode = body.type_user === 'midesk'
      ? await this.nextMideskUserCode()
      : String(body.userCode ?? Date.now());

    const [result] = await this.database.pool('main').execute<ResultSetHeader>(
      `
        INSERT INTO users (
          firstName,lastName,userCode,status,mobile,phone,email,password,address,note,
          role,groupId,extension,extensions_view,departmentId,queues,typeId,loginType,
          created_at,created_by,otherId,otherEmail,firstLogin,is_google2fa
        ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      `,
      [
        body.firstName,
        body.lastName,
        userCode,
        body.status ?? 'pending',
        body.mobile ?? '',
        body.phone ?? '',
        body.email,
        await bcrypt.hash(String(body.password), 12),
        body.address ?? '',
        body.note ?? '',
        body.role ?? 'agent',
        body.groupId,
        body.extension ?? null,
        body.extensions_view ?? null,
        body.departmentId ?? null,
        body.queues ?? null,
        body.typeId ?? 0,
        'website',
        now,
        currentUser?.id ?? null,
        body.otherId ?? null,
        body.otherEmail ?? null,
        body.firstLogin ? 1 : 0,
        body.is_google2fa ?? 'disabled',
      ],
    );

    const insertedId = result.insertId;
    await this.insertUserConfigForCreatedUser(insertedId, body, currentUser?.id);
    const insertedUser = await this.findUserById(insertedId, false, true);
    await this.insertUserHistory('insert', undefined, insertedUser, currentUser);

    return {
      success: {
        id: insertedId,
      },
    };
  }

  private async findUserByEmail(email: string) {
    const rows = await this.database.query<DbRow[]>(
      'main',
      'SELECT * FROM users WHERE email = ? LIMIT 1',
      [email],
    );
    return rows[0];
  }

  private async findUserById(
    id: number,
    includeRelations = false,
    includeTrashed = false,
  ) {
    if (!Number.isFinite(id) || id <= 0) {
      return undefined;
    }

    const rows = await this.database.query<DbRow[]>(
      'main',
      `
        SELECT ${USER_SAFE_SELECT}
        FROM users
        WHERE id = ? ${includeTrashed ? '' : "AND status <> 'trash'"}
        LIMIT 1
      `,
      [id],
    );
    const user = rows[0];
    if (!user || !includeRelations) {
      return user;
    }

    user.userType = user.typeId ? await this.getUserType(user.typeId) : null;
    user.userGroup = user.groupId ? await this.getGroupById(user.groupId) : null;
    return user;
  }

  private async getCurrentUser(payload: AuthPayload | undefined) {
    const userId = Number(payload?.sub ?? payload?.id);
    return this.findUserById(userId, false, true);
  }

  private async getUserType(id: number) {
    const rows = await this.database.query<DbRow[]>(
      'main',
      'SELECT * FROM user_types WHERE id = ? LIMIT 1',
      [id],
    );
    return rows[0] ?? null;
  }

  private async getGroupById(id: number) {
    const rows = await this.database.query<DbRow[]>(
      'main',
      'SELECT * FROM `groups` WHERE id = ? LIMIT 1',
      [id],
    );
    return rows[0] ?? null;
  }

  private async getGroupForLogin(id: number) {
    const rows = await this.database.query<DbRow[]>(
      'main',
      `
        SELECT id,groupName,recording_url,socket_url,limitUser,did,contextout,
               config_dashboard,secret,config,sms_config,connector_server,status
        FROM \`groups\`
        WHERE id = ?
        LIMIT 1
      `,
      [id],
    );
    return rows[0] ?? null;
  }

  private async getGroupHotline(groupId: number) {
    return this.database.query<DbRow[]>(
      'main',
      `
        SELECT fixed_number,fixed_provider,hotline_number,hotline_number_price,
               queues,extensions,discount,queue_config
        FROM group_hotline
        WHERE groupId = ? AND status = 'publish'
      `,
      [groupId],
    );
  }

  private async getUserPermissions(typeId?: number) {
    if (!typeId) {
      return [];
    }

    const rows = await this.database.query<DbRow[]>(
      'main',
      `
        SELECT page, GROUP_CONCAT(action) AS permission
        FROM user_privileges
        WHERE user_type_id = ? AND status = 'publish'
        GROUP BY page
      `,
      [typeId],
    );

    return rows.flatMap((row) =>
      String(row.permission ?? '')
        .split(',')
        .filter(Boolean)
        .map((permission) => ({
          page: row.page,
          permission,
        })),
    );
  }

  private async getQueueAndAgents(user: DbRow | undefined): Promise<[Record<string, any>, Record<string, any>]> {
    if (!user) {
      return [{}, {}];
    }

    const queueName: Record<string, any> = {};
    const hotlines =
      user.role === 'superadmin'
        ? await this.database.query<DbRow[]>('main', 'SELECT queues,extensions,queue_config FROM group_hotline', [])
        : await this.database.query<DbRow[]>(
            'main',
            'SELECT queues,extensions,queue_config FROM group_hotline WHERE groupId = ? AND status = ?',
            [user.groupId, 'publish'],
          );

    for (const hotline of hotlines) {
      Object.assign(queueName, this.parseJsonObject(hotline.queue_config));
    }

    const agents =
      user.role === 'superadmin'
        ? await this.database.query<DbRow[]>(
            'main',
            `
              SELECT CONCAT_WS(' ', lastName, firstName) AS name, userCode AS agentId, extension
              FROM users
              WHERE status <> 'trash'
            `,
            [],
          )
        : await this.database.query<DbRow[]>(
            'main',
            `
              SELECT CONCAT_WS(' ', lastName, firstName) AS name, userCode AS agentId, extension
              FROM users
              WHERE status <> 'trash' AND groupId = ?
            `,
            [user.groupId],
          );

    return [queueName, this.keyBy(agents, 'extension')];
  }

  private async insertUserLog(input: Record<string, any>) {
    const [result] = await this.database.pool('main').execute<ResultSetHeader>(
      `
        INSERT INTO users_log
          (groupid,username,password,ip_address,status,sign_in_time,sign_out_time,created_at,updated_at,userCode)
        VALUES (?,?,?,?,?,?,?,?,?,?)
      `,
      [
        input.groupid ?? null,
        String(input.username ?? '').slice(0, 50),
        String(input.password ?? '').slice(0, 50),
        input.ip_address ?? null,
        input.status ?? null,
        input.sign_in_time ?? null,
        input.sign_out_time ?? null,
        this.nowSql(),
        this.nowSql(),
        input.userCode ?? null,
      ],
    );

    const rows = await this.database.query<DbRow[]>(
      'main',
      'SELECT * FROM users_log WHERE id = ? LIMIT 1',
      [result.insertId],
    );
    return rows[0];
  }

  private async findUserLogById(id: number) {
    const rows = await this.database.query<DbRow[]>(
      'main',
      'SELECT * FROM users_log WHERE id = ? LIMIT 1',
      [id],
    );
    return rows[0];
  }

  private async handleLoginFail(email: string, ip: string): Promise<never> {
    const countRows = await this.database.query<DbRow[]>(
      'main',
      `
        SELECT COUNT(*) AS total
        FROM users_log
        WHERE username = ? AND status = 'fail'
          AND created_at BETWEEN ? AND ?
      `,
      [email, this.startOfTodaySql(), this.endOfTodaySql()],
    );

    if (Number(countRows[0]?.total ?? 0) >= 5) {
      await this.lockIp(ip);
      this.throwError(
        {
          info: 'Bạn đã bị chặn truy cập, liên hệ quản trị viên để mở khóa.',
          alias: 'Error_Ip_Lock',
        },
        HttpStatus.NOT_ACCEPTABLE,
        'Invalid parameters',
      );
    }

    this.throwInvalidAccount();
  }

  private async handleInvalidPassword(email: string): Promise<never> {
    const lastRows = await this.database.query<DbRow[]>(
      'main',
      `
        SELECT updated_at
        FROM users_log
        WHERE username = ? AND status IN ('sign-in','sign-out')
        ORDER BY id DESC
        LIMIT 1
      `,
      [email],
    );

    const lastLogin = lastRows[0]?.updated_at ?? this.nowSql();
    const countRows = await this.database.query<DbRow[]>(
      'main',
      `
        SELECT COUNT(*) AS total
        FROM users_log
        WHERE username = ? AND status = 'fail'
          AND created_at BETWEEN ? AND ?
      `,
      [email, lastLogin, this.endOfTodaySql()],
    );

    if (Number(countRows[0]?.total ?? 0) >= 5) {
      await this.database.pool('main').execute<ResultSetHeader>(
        "UPDATE users SET status = 'lock' WHERE email = ? AND status = 'active'",
        [email],
      );
    }

    this.throwInvalidAccount();
  }

  private async lockIp(ip: string) {
    const rows = await this.database.query<DbRow[]>(
      'main',
      'SELECT id FROM ip_lock WHERE ip_client = ? LIMIT 1',
      [ip],
    );

    if (rows[0]) {
      await this.database.pool('main').execute<ResultSetHeader>(
        'UPDATE ip_lock SET lock_time = ? WHERE id = ?',
        [this.unixNow(), rows[0].id],
      );
      return;
    }

    await this.database.pool('main').execute<ResultSetHeader>(
      'INSERT INTO ip_lock (ip_client, lock_time) VALUES (?, ?)',
      [ip, this.unixNow()],
    );
  }

  private async validateUpdateUser(body: Record<string, any>, current: DbRow) {
    if (body.firstName !== undefined && !this.isBetween(body.firstName, 1, 50)) {
      this.throwValidation({ firstName: 'Xin nhập từ 1 đến 50 ký tự.' });
    }
    if (body.lastName !== undefined && !this.isBetween(body.lastName, 1, 50)) {
      this.throwValidation({ lastName: 'Xin nhập từ 1 đến 50 ký tự.' });
    }
    if (body.email !== undefined) {
      const email = String(body.email);
      if (!this.isBetween(email, 6, 255) || !this.isEmail(email)) {
        this.throwValidation({ email: 'Email không hợp lệ.' });
      }
      await this.assertEmailIsAvailable(email, Number(current.id));
    }
    if (body.password !== undefined && !this.isBetween(body.password, 6, 50)) {
      this.throwValidation({ password: 'Xin nhập từ 6 đến 50 ký tự.' });
    }
    if (body.groupId !== undefined) {
      const group = await this.getGroupById(Number(body.groupId));
      if (!group || group.status === 'trash') {
        this.throwValidation({ groupId: 'Group không tồn tại.' });
      }
    }
    if (body.status !== undefined && !['active', 'lock', 'pending', 'trash'].includes(String(body.status))) {
      this.throwValidation({ status: 'Trạng thái không hợp lệ.' });
    }
    if (
      body.role !== undefined &&
      !['agent', 'admin', 'superadmin', 'supervisor', 'manager'].includes(String(body.role))
    ) {
      this.throwValidation({ role: 'Role không hợp lệ.' });
    }
  }

  private validateCreateMember(body: Record<string, any>) {
    const errors: Record<string, string> = {};
    if (!this.isBetween(body.firstName, 1, 50)) errors.firstName = 'Thông tin này là bắt buộc.';
    if (!this.isBetween(body.lastName, 1, 50)) errors.lastName = 'Thông tin này là bắt buộc.';
    if (!this.isBetween(body.email, 6, 255) || !this.isEmail(String(body.email ?? ''))) {
      errors.email = 'Email không hợp lệ.';
    }
    if (!this.isBetween(body.password, 6, 32)) errors.password = 'Xin nhập từ 6 đến 32 ký tự.';
    if (!body.confirmPassword || body.confirmPassword !== body.password) {
      errors.confirmPassword = 'Mật khẩu xác nhận không trùng với mật khẩu.';
    }
    if (!Number.isFinite(Number(body.groupId))) errors.groupId = 'Group không hợp lệ.';
    if (body.role && !['agent', 'manager', 'supervisor', 'admin', 'superadmin'].includes(String(body.role))) {
      errors.role = 'Role không hợp lệ.';
    }

    if (Object.keys(errors).length) {
      throw new HttpException(
        { code: 406, message: 'Invalid parameters', error: { errors } },
        HttpStatus.NOT_ACCEPTABLE,
      );
    }
  }

  private async assertEmailIsAvailable(email: string, excludeUserId?: number) {
    const params: any[] = [email];
    let sql = "SELECT id FROM users WHERE email = ? AND status <> 'trash'";
    if (excludeUserId) {
      sql += ' AND id <> ?';
      params.push(excludeUserId);
    }
    sql += ' LIMIT 1';

    const rows = await this.database.query<DbRow[]>('main', sql, params);
    if (rows[0]) {
      this.throwValidation({ email: 'Đã tồn tại.' });
    }
  }

  private async assertGroupHasCapacity(groupId: number) {
    const group = await this.getGroupById(groupId);
    if (!group) {
      this.throwValidation({ groupId: 'Group không tồn tại.' });
    }

    const rows = await this.database.query<DbRow[]>(
      'main',
      "SELECT COUNT(*) AS total FROM users WHERE groupId = ? AND status = 'active'",
      [groupId],
    );

    if (Number(group.limitUser ?? 0) > 0 && Number(rows[0]?.total ?? 0) >= Number(group.limitUser)) {
      this.throwError(
        { group_full: 'Group đã vượt quá số lượng thành viên cho phép.' },
        HttpStatus.NOT_ACCEPTABLE,
        'Invalid parameters',
      );
    }
  }

  private async upsertUserConfig(userId: number, body: Record<string, any>, currentUserId?: number) {
    const rows = await this.database.query<DbRow[]>(
      'main',
      'SELECT userid FROM user_config WHERE userid = ? LIMIT 1',
      [userId],
    );

    if (rows[0]) {
      await this.database.pool('main').execute<ResultSetHeader>(
        `
          UPDATE user_config
          SET is_hotdesk = ?, updated_by = ?, updated_at = ?, transports = ?, port = ?
          WHERE userid = ?
        `,
        [
          Number(body.is_hotdesk) === 1 ? 1 : 0,
          currentUserId ?? null,
          this.nowSql(),
          body.transports ?? null,
          body.port ?? null,
          userId,
        ],
      );
      return;
    }

    await this.insertUserConfigForCreatedUser(userId, body, currentUserId);
  }

  private async insertUserConfigForCreatedUser(userId: number, body: Record<string, any>, currentUserId?: number) {
    await this.database.pool('main').execute<ResultSetHeader>(
      `
        INSERT INTO user_config
          (userid,groupid,is_hotdesk,transports,port,time_start_auto_resume,created_at,created_by)
        VALUES (?,?,?,?,?,?,?,?)
      `,
      [
        userId,
        body.groupId ?? null,
        Number(body.is_hotdesk) === 1 ? 1 : 0,
        body.transports ?? null,
        body.port ?? null,
        null,
        this.nowSql(),
        currentUserId ?? null,
      ],
    );
  }

  private async insertUserHistory(
    action: 'insert' | 'update',
    oldUser: DbRow | undefined,
    newUser: DbRow | undefined,
    currentUser: DbRow | undefined,
  ) {
    if (!newUser || !currentUser) {
      return;
    }

    const fullname = `${currentUser.lastName ?? ''} ${currentUser.firstName ?? ''}`.trim();
    const text =
      action === 'insert'
        ? `<b>${fullname}</b> đã tạo tài khoản: <b>${newUser.email}</b>`
        : `<b>${fullname}</b> đã cập nhật tài khoản: <b>${newUser.email}</b>`;
    const dataChange =
      action === 'update'
        ? JSON.stringify(this.diffUsers(oldUser, newUser))
        : null;

    await this.database.pool('main').execute<ResultSetHeader>(
      `
        INSERT INTO data_history (action,action_type,data_change,created_by,groupId,text)
        VALUES (?,?,?,?,?,?)
      `,
      [action, 'user', dataChange, currentUser.id, newUser.groupId, text],
    );
  }

  private diffUsers(oldUser?: DbRow, newUser?: DbRow) {
    const dataChange = { old: [] as Record<string, any>[], new: [] as Record<string, any>[] };
    if (!oldUser || !newUser) {
      return dataChange;
    }

    for (const key of USER_MUTABLE_COLUMNS) {
      if (oldUser[key] !== newUser[key]) {
        dataChange.old.push({ [key]: oldUser[key] });
        dataChange.new.push({ [key]: newUser[key] });
      }
    }

    return dataChange;
  }

  private async nextMideskUserCode() {
    const rows = await this.database.query<DbRow[]>(
      'main',
      `
        SELECT CONCAT('0', (CAST(userCode AS UNSIGNED) + 1)) AS userCode
        FROM users
        WHERE LENGTH(userCode) = 5
        ORDER BY id DESC
        LIMIT 1
      `,
      [],
    );

    return rows[0]?.userCode ?? String(Date.now());
  }

  private signUserToken(user: DbRow, remember: boolean) {
    return this.jwt.signAsync(
      {
        sub: user.id,
        id: user.id,
        email: user.email,
        role: user.role,
        groupId: user.groupId,
        typeId: user.typeId,
      },
      {
        secret: this.jwtSecret(),
        expiresIn: (remember ? '14d' : this.config.get<string>('JWT_EXPIRES_IN', '1d')) as never,
      },
    );
  }

  private sanitizeUser<T extends Record<string, any> | undefined>(user: T): T {
    if (!user) {
      return user;
    }

    const clone = { ...user };
    delete clone.password;
    delete clone.remember_token;
    return clone as T;
  }

  private buildUserOrderSql(sorts: unknown) {
    if (!Array.isArray(sorts) || sorts.length === 0) {
      return 'ORDER BY users.id DESC';
    }

    const allowed = new Set([
      'id',
      'firstName',
      'lastName',
      'email',
      'extension',
      'role',
      'status',
      'created_at',
      'updated_at',
    ]);
    const order = sorts
      .map((sort) => {
        const name = String(sort?.name ?? sort?.field ?? '');
        if (!allowed.has(name)) {
          return undefined;
        }
        const direction = String(sort?.direction ?? sort?.order ?? 'asc').toLowerCase() === 'desc' ? 'DESC' : 'ASC';
        return `users.\`${name}\` ${direction}`;
      })
      .filter(Boolean);

    return order.length ? `ORDER BY ${order.join(', ')}` : 'ORDER BY users.id DESC';
  }

  private normalizePage(value: unknown) {
    const page = Number(value);
    return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
  }

  private normalizePageSize(value: unknown) {
    const size = Number(value);
    return Number.isFinite(size) && size > 0 ? Math.min(Math.floor(size), 500) : 10;
  }

  private normalizeBcryptHash(hash: string) {
    return hash?.startsWith('$2y$') ? `$2b$${hash.slice(4)}` : hash;
  }

  private extractBearerToken(authorization?: string): string | undefined {
    const [type, token] = authorization?.split(' ') ?? [];
    return type?.toLowerCase() === 'bearer' ? token : undefined;
  }

  private getClientIp(request: Request) {
    const forwarded = request.headers['x-forwarded-for'];
    if (Array.isArray(forwarded)) {
      return forwarded[0] ?? request.ip ?? 'Unknown';
    }
    return forwarded?.split(',')[0]?.trim() || request.ip || 'Unknown';
  }

  private jwtSecret() {
    return this.config.get<string>('JWT_SECRET') || 'migration-local-secret';
  }

  private throwInvalidAccount(): never {
    this.throwError(
      {
        info: 'Tên đăng nhập hoặc mật khẩu không chính xác.',
        alias: 'Error_Invalid_Account',
      },
      HttpStatus.NOT_ACCEPTABLE,
      'Invalid parameters',
    );
  }

  private throwLockedAccount(): never {
    this.throwError(
      {
        author: 'Tài khoản bị khóa hoặc chưa xác thực.',
        alias: 'Error_Pending_Account',
      },
      HttpStatus.NOT_ACCEPTABLE,
      'Login failed.',
    );
  }

  private throwValidation(errors: Record<string, string>): never {
    this.throwError(errors, HttpStatus.NOT_ACCEPTABLE, 'Invalid parameters');
  }

  private throwError(errors: Record<string, any>, code: number, message: string): never {
    throw new HttpException(
      {
        error: {
          errors,
        },
        code,
        message,
      },
      code,
    );
  }

  private isBetween(value: unknown, min: number, max: number) {
    const text = String(value ?? '');
    return text.length >= min && text.length <= max;
  }

  private isEmail(value: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  private emptyStringToNullFor(key: string, value: unknown) {
    if (['extension', 'extensions_view', 'queues', 'otherId', 'otherEmail', 'is_google2fa'].includes(key)) {
      return value === '' ? null : value;
    }
    return value;
  }

  private parseJsonObject(value: unknown) {
    if (!value || typeof value !== 'string') {
      return {};
    }

    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? parsed
        : {};
    } catch {
      return {};
    }
  }

  private keyBy(rows: DbRow[], key: string) {
    return rows.reduce<Record<string, any>>((acc, row) => {
      if (row[key] !== undefined && row[key] !== null && row[key] !== '') {
        acc[String(row[key])] = row;
      }
      return acc;
    }, {});
  }

  private unixNow() {
    return Math.floor(Date.now() / 1000);
  }

  private nowSql(date = new Date()) {
    return this.toSqlDateTime(date);
  }

  private startOfTodaySql() {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return this.toSqlDateTime(date);
  }

  private endOfTodaySql() {
    const date = new Date();
    date.setHours(23, 59, 59, 999);
    return this.toSqlDateTime(date);
  }

  private toSqlDateTime(date: Date) {
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }
}
