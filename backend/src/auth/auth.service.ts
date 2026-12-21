import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { TokenService } from '@nestjs/authentication';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import type { Repository } from 'typeorm';
import { isDuplicateKey } from '../common/db-errors.js';
import { User } from '../users/user.entity.js';
import type { LoginBody, RegisterBody } from './auth.schemas.js';

const BCRYPT_COST = 10;
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', BCRYPT_COST);

export type PublicUser = Pick<User, 'id' | 'fullName' | 'email'>;

export interface AuthResult {
  accessToken: string;
  expiresIn: number;
  user: PublicUser;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly tokens: TokenService,
  ) {}

  async register(body: RegisterBody): Promise<AuthResult> {
    const passwordHash = await bcrypt.hash(body.password, BCRYPT_COST);
    let saved: User;
    try {
      // Chèn thẳng và bắt lỗi trùng khóa UNIQUE thay vì kiểm tra trước (tránh race).
      saved = await this.users.save(
        this.users.create({ fullName: body.fullName, email: body.email, passwordHash }),
      );
    } catch (error) {
      if (isDuplicateKey(error)) {
        throw new ConflictException('Email đã được sử dụng. Vui lòng chọn email khác.');
      }
      throw error;
    }
    return this.issue(saved);
  }

  async login(body: LoginBody): Promise<AuthResult> {
    const found = await this.users
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('u.email = :email', { email: body.email })
      .getOne();

    // Luôn so khớp hash (kể cả khi không có user) rồi mới quyết định.
    const valid = await bcrypt.compare(body.password, found?.passwordHash ?? DUMMY_HASH);
    if (!found || !valid) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }
    return this.issue(found);
  }

  private async issue(user: User): Promise<AuthResult> {
    const { accessToken, expiresIn } = await this.tokens.issue(String(user.id), { method: 'password' });
    return { accessToken, expiresIn, user: toPublicUser(user) };
  }
}

export function toPublicUser(user: User): PublicUser {
  return { id: user.id, fullName: user.fullName, email: user.email };
}
