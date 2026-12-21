import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { isDuplicateKey } from '../common/db-errors.js';
import { User } from './user.entity.js';
import type { UpdateMeBody } from './users.schemas.js';

export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  createdAt: Date;
}

export function toProfile(user: User): UserProfile {
  return { id: user.id, fullName: user.fullName, email: user.email, createdAt: user.createdAt };
}

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly users: Repository<User>) {}

  /** Đổi họ tên / email. Email trùng → 409 (bắt lỗi UNIQUE, không kiểm tra trước để tránh race). */
  async updateMe(userId: number, changes: UpdateMeBody): Promise<UserProfile> {
    try {
      await this.users.update({ id: userId }, changes);
    } catch (error) {
      if (isDuplicateKey(error)) {
        throw new ConflictException('Email đã được sử dụng. Vui lòng chọn email khác.');
      }
      throw error;
    }
    const updated = await this.users.findOneBy({ id: userId });
    if (!updated) throw new NotFoundException('Tài khoản không còn tồn tại');
    return toProfile(updated);
  }
}
