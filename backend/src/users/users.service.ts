import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';

import { Prisma, UserRole, UserStatus } from '@prisma/client';

import * as bcrypt from 'bcrypt';

import { PrismaService } from '../prisma/prisma.service.js';

import { CreateStaffDto } from './dto/create-staff.dto.js';

import { UpdateStaffDto } from './dto/update-staff.dto.js';

import { UpdateStaffStatusDto } from './dto/update-staff-status.dto.js';

import { ResetStaffPasswordDto } from './dto/reset-staff-password.dto.js';

import { UnauthorizedException } from '@nestjs/common';

// ================================
// SAFE USER RESPONSE FIELDS
// ================================

const safeUserSelect = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  role: true,
  status: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export type SafeUser = Prisma.UserGetPayload<{
  select: typeof safeUserSelect;
}>;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  // ================================
  // DATABASE ERROR HANDLER
  // ================================

  async findByEmailForAuth(email: string) {
    return this.prisma.user.findUnique({
      where: {
        email: email.trim().toLowerCase(),
      },

      select: {
        ...safeUserSelect,
        passwordHash: true,
        tokenVersion: true,
      },
    });
  }

  // ================================
  // AUTHENTICATION LOOKUP
  // ================================

  async findById(id: string): Promise<SafeUser | null> {
    return this.prisma.user.findUnique({
      where: { id },

      select: safeUserSelect,
    });
  }

  // ================================
  // FIND SAFE USER PROFILE
  // ================================

  async updateLastLogin(id: string, expectedTokenVersion: number) {
    try {
      return await this.prisma.user.update({
        where: {
          id,
          status: UserStatus.ACTIVE,
          tokenVersion: expectedTokenVersion,
        },

        data: {
          lastLoginAt: new Date(),
        },

        select: {
          ...safeUserSelect,
          tokenVersion: true,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new UnauthorizedException('Invalid email or password');
      }

      throw error;
    }
  }

  // ================================
  // UPDATE LAST LOGIN
  // ================================

  async findAll(): Promise<SafeUser[]> {
    return this.prisma.user.findMany({
      select: safeUserSelect,

      orderBy: [{ role: 'asc' }, { createdAt: 'desc' }],
    });
  }

  // ================================
  // LIST ALL USER ACCOUNTS
  // ================================

  async getUserById(id: string): Promise<SafeUser> {
    const user = await this.findById(id);

    if (!user) {
      throw new NotFoundException('User account not found');
    }

    return user;
  }

  // ================================
  // GET USER ACCOUNT
  // ================================

  async createStaff(dto: CreateStaffDto) {
    const email = dto.email.trim().toLowerCase();

    // bcrypt has a 72-byte password limit.

    if (
      dto.password.length < 12 ||
      Buffer.byteLength(dto.password, 'utf8') > 72
    ) {
      throw new BadRequestException(
        'Password must contain at least 12 characters and no more than 72 UTF-8 bytes',
      );
    }

    // Check existing email.

    const existingUser = await this.prisma.user.findUnique({
      where: { email },

      select: {
        id: true,
      },
    });

    if (existingUser) {
      throw new ConflictException('An account with this email already exists');
    }

    // Hash the staff password.

    const passwordHash = await bcrypt.hash(dto.password, 12);

    try {
      const user = await this.prisma.user.create({
        data: {
          firstName: dto.firstName.trim(),

          lastName: dto.lastName.trim(),

          email,

          passwordHash,

          role: UserRole.STAFF,

          status: UserStatus.ACTIVE,
        },

        select: safeUserSelect,
      });

      return {
        message: 'Staff account created successfully',

        user,
      };
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  // ================================
  // CREATE STAFF ACCOUNT
  // ================================

  async updateStaff(id: string, dto: UpdateStaffDto) {
    await this.ensureStaffAccount(id);

    const data: Prisma.UserUpdateInput = {};

    if (dto.firstName !== undefined) {
      data.firstName = dto.firstName.trim();
    }

    if (dto.lastName !== undefined) {
      data.lastName = dto.lastName.trim();
    }

    if (dto.email !== undefined) {
      data.email = dto.email.trim().toLowerCase();
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException('No update fields provided');
    }

    try {
      const user = await this.prisma.user.update({
        where: {
          id,
          role: UserRole.STAFF,
        },

        data,

        select: safeUserSelect,
      });

      return {
        message: 'Staff profile updated successfully',

        user,
      };
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  // ================================
  // PROTECT OWNER ACCOUNT
  // ================================

  async findSessionById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },

      select: {
        ...safeUserSelect,
        tokenVersion: true,
      },
    });
  }

  // ================================
  // UPDATE STAFF PROFILE
  // ================================

  async updateStaffStatus(id: string, dto: UpdateStaffStatusDto) {
    const existingUser = await this.ensureStaffAccount(id);

    if (existingUser.status === dto.status) {
      return {
        message: 'Account status is already up to date',
        user: existingUser,
      };
    }

    try {
      const user = await this.prisma.user.update({
        where: {
          id,
          role: UserRole.STAFF,
          status: existingUser.status,
        },

        data: {
          status: dto.status,

          tokenVersion: {
            increment: 1,
          },
        },

        select: safeUserSelect,
      });

      return {
        message: 'Staff account status updated successfully',
        user,
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new ConflictException(
          'Account changed concurrently. Refresh and try again.',
        );
      }

      this.handleDatabaseError(error);
    }
  }

  async resetStaffPassword(id: string, dto: ResetStaffPasswordDto) {
    await this.ensureStaffAccount(id);

    if (
      dto.newPassword.length < 12 ||
      Buffer.byteLength(dto.newPassword, 'utf8') > 72
    ) {
      throw new BadRequestException(
        'Password must contain at least 12 characters and no more than 72 UTF-8 bytes',
      );
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 12);

    try {
      const user = await this.prisma.user.update({
        where: {
          id,
          role: UserRole.STAFF,
        },

        data: {
          passwordHash,

          tokenVersion: {
            increment: 1,
          },
        },

        select: safeUserSelect,
      });

      return {
        message: 'Staff password reset successfully',
        user,
      };
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  // ================================
  // UPDATE STAFF ACCOUNT STATUS
  // ================================

  private handleDatabaseError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ConflictException(
          'An account with this email already exists',
        );
      }

      if (error.code === 'P2025') {
        throw new NotFoundException('User account not found');
      }
    }

    throw error;
  }

  // ================================
  // RESET STAFF PASSWORD
  // ================================

  private async ensureStaffAccount(id: string): Promise<SafeUser> {
    const user = await this.getUserById(id);

    if (user.role !== UserRole.STAFF) {
      throw new ForbiddenException(
        'This operation is restricted to staff accounts',
      );
    }

    return user;
  }
}
