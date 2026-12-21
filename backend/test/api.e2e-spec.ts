import type { INestApplication } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import { QueryFailedError } from 'typeorm';
import { configureApp } from '../src/app.setup.js';
import { AuthController } from '../src/auth/auth.controller.js';
import { AuthService } from '../src/auth/auth.service.js';
import { JwtAuth } from '../src/auth/jwt-auth.provider.js';
import { FavoritesController } from '../src/favorites/favorites.controller.js';
import { FavoritesService } from '../src/favorites/favorites.service.js';
import { RecipesController } from '../src/recipes/recipes.controller.js';
import { RecipesService } from '../src/recipes/recipes.service.js';
import { User } from '../src/users/user.entity.js';
import { UsersController } from '../src/users/users.controller.js';
import { UsersService } from '../src/users/users.service.js';

/**
 * Chạy các route thật (guard, validation, JWT) với kho user giả trong bộ nhớ,
 * nên không cần MySQL. RecipesService, FavoritesService, UsersService được thay
 * bằng mock; quy tắc của chúng có unit test riêng.
 */
function fakeUserRepository() {
  const rows: User[] = [];
  let nextId = 1;
  const publicCopy = (u: User) => {
    const { passwordHash: _hidden, ...rest } = u;
    return rest as User;
  };
  return {
    rows,
    create: (data: Partial<User>) => ({ ...data }) as User,
    save: async (user: User) => {
      if (rows.some((r) => r.email === user.email)) {
        const driverError = Object.assign(new Error('Duplicate entry'), { code: 'ER_DUP_ENTRY' });
        throw new QueryFailedError('INSERT INTO users', [], driverError);
      }
      const saved = { ...user, id: nextId++, createdAt: new Date() } as User;
      rows.push(saved);
      return saved;
    },
    findOneBy: async ({ id }: { id: number }) => {
      const found = rows.find((r) => r.id === id);
      return found ? publicCopy(found) : null;
    },
    createQueryBuilder: () => {
      let email = '';
      const qb = {
        addSelect: () => qb,
        where: (_sql: string, params: { email: string }) => {
          email = params.email;
          return qb;
        },
        getOne: async () => rows.find((r) => r.email === email) ?? null,
      };
      return qb;
    },
  };
}

describe('API (e2e)', () => {
  let app: INestApplication;
  let users: ReturnType<typeof fakeUserRepository>;
  const recipes = { list: vi.fn(), findOne: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() };
  const favorites = { list: vi.fn(), add: vi.fn(), remove: vi.fn() };
  const usersService = { updateMe: vi.fn() };

  beforeAll(async () => {
    users = fakeUserRepository();
    const moduleRef = await Test.createTestingModule({
      imports: [
        AuthenticationModule.forRoot({
          accessToken: { key: 'test-secret-key-that-is-at-least-32-bytes-long', ttl: '7d' },
          refreshToken: false,
        }),
      ],
      controllers: [AuthController, UsersController, RecipesController, FavoritesController],
      providers: [
        AuthService,
        JwtAuth,
        { provide: getRepositoryToken(User), useValue: users },
        { provide: RecipesService, useValue: recipes },
        { provide: FavoritesService, useValue: favorites },
        { provide: UsersService, useValue: usersService },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(() => app.close());

  const register = (body: object) => request(app.getHttpServer()).post('/api/auth/register').send(body);
  const login = (body: object) => request(app.getHttpServer()).post('/api/auth/login').send(body);

  describe('POST /api/auth/register', () => {
    it('tạo tài khoản, trả token và không lộ password hash', async () => {
      const res = await register({ fullName: ' An ', email: 'AN@Example.com ', password: 'secret123' }).expect(201);
      expect(res.body.accessToken).toEqual(expect.any(String));
      expect(res.body.user).toEqual({ id: 1, fullName: 'An', email: 'an@example.com' });
      expect(JSON.stringify(res.body)).not.toContain('passwordHash');
      expect(users.rows[0].passwordHash).toMatch(/^\$2[aby]\$10\$/);
    });

    it('email đã tồn tại → 409', async () => {
      await register({ fullName: 'An 2', email: 'an@example.com', password: 'secret123' }).expect(409);
    });

    it('dữ liệu sai → 400', async () => {
      const res = await register({ fullName: '', email: 'not-an-email', password: '123' }).expect(400);
      expect(res.body.message).toHaveLength(3);
    });
  });

  describe('POST /api/auth/login', () => {
    it('đúng mật khẩu → 200 kèm token', async () => {
      const res = await login({ email: 'an@example.com', password: 'secret123' }).expect(200);
      expect(res.body.accessToken).toEqual(expect.any(String));
    });

    it('sai mật khẩu và email không tồn tại trả cùng một lỗi 401', async () => {
      const wrong = await login({ email: 'an@example.com', password: 'nope' }).expect(401);
      const unknown = await login({ email: 'ghost@example.com', password: 'nope' }).expect(401);
      expect(wrong.body.message).toBe(unknown.body.message);
    });

    it('đăng nhập được bằng hash $2a$ do Spring BCryptPasswordEncoder tạo', async () => {
      const springHash = bcrypt.hashSync('oldpass', 10).replace(/^\$2b\$/, '$2a$');
      users.rows.push({ id: 99, fullName: 'Old', email: 'old@example.com', passwordHash: springHash } as User);
      await login({ email: 'old@example.com', password: 'oldpass' }).expect(200);
    });
  });

  describe('Các route cần token', () => {
    let token: string;
    beforeAll(async () => {
      token = (await login({ email: 'an@example.com', password: 'secret123' })).body.accessToken;
    });

    it('GET /api/users/me: không token → 401, token giả → 401, có token → user hiện tại', async () => {
      await request(app.getHttpServer()).get('/api/users/me').expect(401);
      await request(app.getHttpServer()).get('/api/users/me').auth('forged.token.value', { type: 'bearer' }).expect(401);
      const res = await request(app.getHttpServer()).get('/api/users/me').auth(token, { type: 'bearer' }).expect(200);
      expect(res.body).toMatchObject({ id: 1, email: 'an@example.com' });
      expect(res.body.passwordHash).toBeUndefined();
    });

    it('GET /api/recipes: khách gọi được (viewerId = null), có token thì truyền id user', async () => {
      recipes.list.mockResolvedValue([]);
      await request(app.getHttpServer()).get('/api/recipes?search=phở').expect(200);
      expect(recipes.list).toHaveBeenLastCalledWith('phở', null);

      await request(app.getHttpServer()).get('/api/recipes').auth(token, { type: 'bearer' }).expect(200);
      expect(recipes.list).toHaveBeenLastCalledWith(undefined, 1);
    });

    it('GET /api/recipes/:id: khách → 401, id sai → 400, có token → chi tiết', async () => {
      await request(app.getHttpServer()).get('/api/recipes/1').expect(401);
      await request(app.getHttpServer()).get('/api/recipes/abc').auth(token, { type: 'bearer' }).expect(400);

      recipes.findOne.mockResolvedValue({ id: 1, title: 'Phở bò' });
      const res = await request(app.getHttpServer()).get('/api/recipes/1').auth(token, { type: 'bearer' }).expect(200);
      expect(res.body.title).toBe('Phở bò');
      expect(recipes.findOne).toHaveBeenLastCalledWith(1, 1);
    });

    const authed = (req: request.Test) => req.auth(token, { type: 'bearer' });
    const server = () => request(app.getHttpServer());

    it('PUT /api/users/me: không token → 401, body rỗng → 400, hợp lệ → hồ sơ mới', async () => {
      await server().put('/api/users/me').send({ fullName: 'B' }).expect(401);
      await authed(server().put('/api/users/me')).send({}).expect(400);
      usersService.updateMe.mockResolvedValue({ id: 1, fullName: 'An mới', email: 'an@example.com' });
      const res = await authed(server().put('/api/users/me')).send({ fullName: ' An mới ' }).expect(200);
      expect(res.body.fullName).toBe('An mới');
      expect(usersService.updateMe).toHaveBeenLastCalledWith(1, { fullName: 'An mới' });
    });

    describe('Tạo / sửa / xóa món', () => {
      const valid = { title: 'Bún riêu', calories: 400, instructions: [{ description: 'Nấu' }] };

      it('POST /api/recipes: khách → 401, số âm → 400, hợp lệ → 201 với chủ là người gọi', async () => {
        await server().post('/api/recipes').send(valid).expect(401);
        const bad = await authed(server().post('/api/recipes')).send({ title: '', calories: -5 }).expect(400);
        expect(bad.body.message.length).toBeGreaterThanOrEqual(2);

        recipes.create.mockResolvedValue({ id: 11, title: 'Bún riêu', isOwner: true });
        const res = await authed(server().post('/api/recipes')).send(valid).expect(201);
        expect(res.body.id).toBe(11);
        expect(recipes.create).toHaveBeenLastCalledWith(1, expect.objectContaining({ title: 'Bún riêu', servings: 1 }));
      });

      it('body không được tự đặt userId (bị bỏ qua)', async () => {
        recipes.create.mockResolvedValue({ id: 12 });
        await authed(server().post('/api/recipes')).send({ ...valid, userId: 99 }).expect(201);
        expect(recipes.create.mock.lastCall?.[1]).not.toHaveProperty('userId');
      });

      it('PUT /api/recipes/:id: truyền id món + id người gọi; 403 từ service được giữ nguyên', async () => {
        recipes.update.mockResolvedValue({ id: 5 });
        await authed(server().put('/api/recipes/5')).send(valid).expect(200);
        expect(recipes.update).toHaveBeenLastCalledWith(5, 1, expect.objectContaining({ title: 'Bún riêu' }));

        const { ForbiddenException } = await import('@nestjs/common');
        recipes.update.mockRejectedValue(new ForbiddenException('Không thể sửa hoặc xóa món hệ thống'));
        await authed(server().put('/api/recipes/1')).send(valid).expect(403);
      });

      it('DELETE /api/recipes/:id → 204, không body', async () => {
        await server().delete('/api/recipes/5').expect(401);
        recipes.remove.mockResolvedValue(undefined);
        const res = await authed(server().delete('/api/recipes/5')).expect(204);
        expect(res.text).toBe('');
        expect(recipes.remove).toHaveBeenLastCalledWith(5, 1);
      });
    });

    describe('Yêu thích', () => {
      it('GET /api/favorites: khách → 401; có token → danh sách của chính mình', async () => {
        await server().get('/api/favorites').expect(401);
        favorites.list.mockResolvedValue([{ id: 2 }]);
        const res = await authed(server().get('/api/favorites')).expect(200);
        expect(res.body).toEqual([{ id: 2 }]);
        expect(favorites.list).toHaveBeenLastCalledWith(1);
      });

      it('POST /api/favorites/:id → 201 khi thêm mới, 200 khi đã có', async () => {
        favorites.add.mockResolvedValueOnce({ created: true });
        const res = await authed(server().post('/api/favorites/2')).expect(201);
        expect(res.body).toEqual({ recipeId: 2, isFavorite: true });

        favorites.add.mockResolvedValueOnce({ created: false });
        await authed(server().post('/api/favorites/2')).expect(200);
        await authed(server().post('/api/favorites/abc')).expect(400);
      });

      it('DELETE /api/favorites/:id → 204', async () => {
        favorites.remove.mockResolvedValue(undefined);
        await authed(server().delete('/api/favorites/2')).expect(204);
        expect(favorites.remove).toHaveBeenLastCalledWith(1, 2);
      });
    });
  });
});
