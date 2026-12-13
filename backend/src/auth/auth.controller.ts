import {
  Controller,
  Post,
  Get,
  Body,
  HttpCode,
  HttpStatus,
  Header,
} from '@nestjs/common';

import { AuthService } from './auth.service.js';

import { LoginDto } from './dto/login.dto.js';

import { Public } from './decorators/public.decorator.js';

import { CurrentUser } from './decorators/current-user.decorator.js';

import type { SafeUser } from '../users/users.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // ================================
  // PUBLIC LOGIN ENDPOINT
  // ================================

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  // ================================
  // AUTHENTICATED USER PROFILE
  // ================================

  @Get('me')
  @Header('Cache-Control', 'no-store')
  getProfile(@CurrentUser() user: SafeUser) {
    return { user };
  }
}
