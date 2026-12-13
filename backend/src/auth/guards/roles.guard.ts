import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';

import { Reflector } from '@nestjs/core';

import { UserRole } from '@prisma/client';

import { ROLES_KEY } from '../decorators/roles.decorator.js';

import type { SafeUser } from '../../users/users.service.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Retrieve required roles.

    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // No explicit role restriction.

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // Retrieve authenticated user.

    const request = context.switchToHttp().getRequest<{ user?: SafeUser }>();

    const user = request.user;

    if (!user) {
      throw new UnauthorizedException('Authentication required');
    }

    // Verify the user's current role.

    const hasPermission = requiredRoles.includes(user.role);

    if (!hasPermission) {
      throw new ForbiddenException(
        'You do not have permission to perform this operation',
      );
    }

    return true;
  }
}
