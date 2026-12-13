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
  // VALIDATE AUTHENTICATED USER
  // ================================

  async validate(payload: JwtPayload) {
    if (typeof payload.sub !== 'string' || !payload.sub) {
      throw new UnauthorizedException('Invalid access token');
    }

    const user = await this.usersService.findById(payload.sub);

    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Account is unavailable');
    }

    return user;
  }
}
