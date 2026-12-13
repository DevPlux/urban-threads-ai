import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseUUIDPipe,
  Header,
} from '@nestjs/common';

import { UserRole } from '@prisma/client';

import { UsersService } from './users.service.js';

import { CreateStaffDto } from './dto/create-staff.dto.js';

import { UpdateStaffDto } from './dto/update-staff.dto.js';

import { UpdateStaffStatusDto } from './dto/update-staff-status.dto.js';

import { ResetStaffPasswordDto } from './dto/reset-staff-password.dto.js';

import { Roles } from '../auth/decorators/roles.decorator.js';

@Controller('users')
@Roles(UserRole.OWNER)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // ================================
  // LIST ALL USERS
  // ================================

  @Get()
  @Header('Cache-Control', 'no-store')
  findAll() {
    return this.usersService.findAll();
  }

  // ================================
  // GET USER BY ID
  // ================================

  @Get(':id')
  @Header('Cache-Control', 'no-store')
  findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.getUserById(id);
  }

  // ================================
  // CREATE STAFF ACCOUNT
  // ================================

  @Post()
  @Header('Cache-Control', 'no-store')
  createStaff(@Body() dto: CreateStaffDto) {
    return this.usersService.createStaff(dto);
  }

  // ================================
  // UPDATE STAFF PROFILE
  // ================================

  @Patch(':id')
  @Header('Cache-Control', 'no-store')
  updateStaff(
    @Param('id', ParseUUIDPipe) id: string,

    @Body() dto: UpdateStaffDto,
  ) {
    return this.usersService.updateStaff(id, dto);
  }

  // ================================
  // UPDATE STAFF STATUS
  // ================================

  @Patch(':id/status')
  @Header('Cache-Control', 'no-store')
  updateStaffStatus(
    @Param('id', ParseUUIDPipe) id: string,

    @Body() dto: UpdateStaffStatusDto,
  ) {
    return this.usersService.updateStaffStatus(id, dto);
  }

  // ================================
  // RESET STAFF PASSWORD
  // ================================

  @Patch(':id/password')
  @Header('Cache-Control', 'no-store')
  resetStaffPassword(
    @Param('id', ParseUUIDPipe) id: string,

    @Body() dto: ResetStaffPasswordDto,
  ) {
    return this.usersService.resetStaffPassword(id, dto);
  }
}
