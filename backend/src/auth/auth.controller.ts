import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { AuthService } from './auth.service.js';
import { loginSchema, registerSchema, type LoginBody, type RegisterBody } from './auth.schemas.js';

@Public()
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /** POST /api/auth/register → 201 { accessToken, expiresIn, user } */
  @Post('register')
  register(@Body({ schema: registerSchema }) body: RegisterBody) {
    return this.auth.register(body);
  }

  /** POST /api/auth/login → 200 { accessToken, expiresIn, user } */
  @Post('login')
  @HttpCode(200)
  login(@Body({ schema: loginSchema }) body: LoginBody) {
    return this.auth.login(body);
  }
}
