import { ConfigService } from '@nestjs/config';

// ================================
// JWT CONSTANTS
// ================================

export const JWT_ISSUER = 'urban-threads-api';

export const JWT_AUDIENCE = 'urban-threads-management';

// ================================
// VALIDATE JWT SECRET
// ================================

export function getJwtSecret(configService: ConfigService): string {
  const secret = configService.get<string>('JWT_SECRET');

  if (!secret || !/^[a-fA-F0-9]{128}$/.test(secret)) {
    throw new Error('JWT_SECRET must be a valid 64-byte hexadecimal secret');
  }

  return secret;
}

// ================================
// VALIDATE TOKEN EXPIRATION
// ================================

export function getJwtExpiration(configService: ConfigService): number {
  const expiration = Number(
    configService.get<string>('JWT_EXPIRES_IN_SECONDS', '900'),
  );

  if (
    !Number.isSafeInteger(expiration) ||
    expiration <= 0 ||
    expiration > 3600
  ) {
    throw new Error('Invalid JWT expiration configuration');
  }

  return expiration;
}
