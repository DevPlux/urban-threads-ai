import { Injectable, UnauthorizedException } from '@nestjs/common';

import { ConfigService } from '@nestjs/config';

import { PassportStrategy } from '@nestjs/passport';

import { ExtractJwt, Strategy } from 'passport-jwt';

import { UserStatus } from '@prisma/client';

import { UsersService } from '../../users/users.service.js';

import type { JwtPayload } from '../interfaces/jwt-payload.interface.js';

import { getJwtSecret, JWT_ISSUER, JWT_AUDIENCE } from '../auth.config.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    configService: ConfigService,

    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),

      ignoreExpiration: false,

      secretOrKey: getJwtSecret(configService),

      algorithms: ['HS256'],

      issuer: JWT_ISSUER,

      audience: JWT_AUDIENCE,
    });
  }

  // ================================
  // VALIDATE AUTHENTICATED SESSION
  // ================================

  async validate(payload: JwtPayload) {
    if (
      typeof payload.sub !== 'string' ||
      !payload.sub ||
      !Number.isSafeInteger(payload.tokenVersion) ||
      payload.tokenVersion < 0
    ) {
      throw new UnauthorizedException('Invalid access token');
    }

    const sessionUser = await this.usersService.findSessionById(payload.sub);

    if (!sessionUser || sessionUser.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Account is unavailable');
    }

    if (sessionUser.tokenVersion !== payload.tokenVersion) {
      throw new UnauthorizedException(
        'Session is no longer valid. Please log in again.',
      );
    }

    const { tokenVersion: _tokenVersion, ...safeUser } = sessionUser;

    return safeUser;
  }
}
