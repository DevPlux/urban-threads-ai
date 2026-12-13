import { Module } from '@nestjs/common';

import { APP_GUARD } from '@nestjs/core';

import { ConfigModule, ConfigService } from '@nestjs/config';

import { JwtModule } from '@nestjs/jwt';

import { PassportModule } from '@nestjs/passport';

import { UsersModule } from '../users/users.module.js';

import { AuthController } from './auth.controller.js';

import { AuthService } from './auth.service.js';

import { JwtStrategy } from './strategies/jwt.strategy.js';

import { JwtAuthGuard } from './guards/jwt-auth.guard.js';

import { RolesGuard } from './guards/roles.guard.js';

import {
  getJwtSecret,
  getJwtExpiration,
  JWT_ISSUER,
  JWT_AUDIENCE,
} from './auth.config.js';

@Module({
  imports: [
    ConfigModule,

    UsersModule,

    PassportModule.register({
      defaultStrategy: 'jwt',
      session: false,
    }),

    JwtModule.registerAsync({
      imports: [ConfigModule],

      inject: [ConfigService],

      useFactory: (configService: ConfigService) => ({
        secret: getJwtSecret(configService),

        signOptions: {
          algorithm: 'HS256',

          expiresIn: getJwtExpiration(configService),

          issuer: JWT_ISSUER,

          audience: JWT_AUDIENCE,
        },
      }),
    }),
  ],

  controllers: [AuthController],

  providers: [
    AuthService,

    JwtStrategy,

    JwtAuthGuard,

    RolesGuard,

    // Global authentication guard

    {
      provide: APP_GUARD,
      useExisting: JwtAuthGuard,
    },

    // Global authorization guard

    {
      provide: APP_GUARD,
      useExisting: RolesGuard,
    },
  ],

  exports: [AuthService, JwtAuthGuard, RolesGuard, PassportModule],
})
export class AuthModule {}
