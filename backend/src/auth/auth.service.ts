import {
  Injectable,
  UnauthorizedException,
  OnModuleInit,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';

import { ConfigService } from '@nestjs/config';

import { UserStatus } from '@prisma/client';

import * as bcrypt from 'bcrypt';

import { randomBytes } from 'node:crypto';

import { UsersService } from '../users/users.service.js';

import { LoginDto } from './dto/login.dto.js';

import type { JwtPayload } from './interfaces/jwt-payload.interface.js';

import { getJwtExpiration } from './auth.config.js';

@Injectable()
export class AuthService implements OnModuleInit {
  private dummyPasswordHash!: string;

  constructor(
    private readonly usersService: UsersService,

    private readonly jwtService: JwtService,

    private readonly configService: ConfigService,
  ) {}

  // ================================
  // INITIALIZE DUMMY PASSWORD HASH
  // ================================

  async onModuleInit() {
    this.dummyPasswordHash = await bcrypt.hash(
      randomBytes(32).toString('hex'),
      12,
    );
  }

  // ================================
  // USER LOGIN
  // ================================

  async login(dto: LoginDto) {
    if (Buffer.byteLength(dto.password, 'utf8') > 72) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const user = await this.usersService.findByEmailForAuth(dto.email);

    const passwordHash = user?.passwordHash ?? this.dummyPasswordHash;

    const isPasswordValid = await bcrypt.compare(dto.password, passwordHash);

    if (!user || !isPasswordValid || user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Verify that the account has not changed
    // during password verification.

    const sessionUser = await this.usersService.updateLastLogin(
      user.id,
      user.tokenVersion,
    );

    if (sessionUser.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Separate internal session fields
    // from the public user response.

    const { tokenVersion, ...safeUser } = sessionUser;

    const payload: JwtPayload = {
      sub: safeUser.id,
      email: safeUser.email,
      role: safeUser.role,
      tokenVersion,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      message: 'Login successful',

      accessToken,

      tokenType: 'Bearer',

      expiresIn: getJwtExpiration(this.configService),

      user: safeUser,
    };
  }
}
