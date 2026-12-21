import { ConflictException } from '@nestjs/common';
import { QueryFailedError, type Repository } from 'typeorm';
import type { User } from './user.entity.js';
import { updateMeSchema } from './users.schemas.js';
import { UsersService } from './users.service.js';

const createdAt = new Date('2026-01-01T00:00:00Z');

describe('UsersService.updateMe', () => {
  it('cập nhật theo id người gọi và trả hồ sơ mới (không có password hash)', async () => {
    const repo = {
      update: vi.fn(async () => ({ affected: 1 })),
      findOneBy: vi.fn(async () => ({ id: 3, fullName: 'An mới', email: 'an@x.com', createdAt })),
    };
    const service = new UsersService(repo as unknown as Repository<User>);
    const profile = await service.updateMe(3, { fullName: 'An mới' });
    expect(repo.update).toHaveBeenCalledWith({ id: 3 }, { fullName: 'An mới' });
    expect(profile).toEqual({ id: 3, fullName: 'An mới', email: 'an@x.com', createdAt });
  });

  it('email trùng người khác → 409', async () => {
    const dup = new QueryFailedError('UPDATE users', [], Object.assign(new Error('dup'), { code: 'ER_DUP_ENTRY' }));
    const repo = { update: vi.fn(async () => Promise.reject(dup)), findOneBy: vi.fn() };
    const service = new UsersService(repo as unknown as Repository<User>);
    await expect(service.updateMe(3, { email: 'taken@x.com' })).rejects.toBeInstanceOf(ConflictException);
  });

  it('schema: chuẩn hóa email, body rỗng bị từ chối', () => {
    expect(updateMeSchema.parse({ email: ' AN@X.com ' })).toEqual({ email: 'an@x.com' });
    expect(updateMeSchema.safeParse({}).success).toBe(false);
  });
});
