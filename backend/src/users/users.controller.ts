import { Body, Controller, Get, Put } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { User } from './user.entity.js';
import { updateMeSchema, type UpdateMeBody } from './users.schemas.js';
import { toProfile, UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  /** GET /api/users/me */
  @Get('me')
  me(@CurrentUser() user: User) {
    return toProfile(user);
  }

  /** PUT /api/users/me — body { fullName?, email? } */
  @Put('me')
  updateMe(@CurrentUser() user: User, @Body({ schema: updateMeSchema }) body: UpdateMeBody) {
    return this.users.updateMe(user.id, body);
  }
}
