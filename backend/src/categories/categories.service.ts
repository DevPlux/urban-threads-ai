import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { Prisma } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service.js';

import { CreateCategoryDto } from './dto/create-category.dto.js';

import { UpdateCategoryDto } from './dto/update-category.dto.js';

// ================================
// CATEGORY RESPONSE INCLUDE
// ================================

const categoryInclude = {
  _count: {
    select: {
      products: true,
    },
  },
} satisfies Prisma.CategoryInclude;

// ================================
// CATEGORIES SERVICE
// ================================

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  // ================================
  // GET ALL CATEGORIES
  // ================================

  async findAll() {
    return this.prisma.category.findMany({
      include: categoryInclude,

      orderBy: {
        name: 'asc',
      },
    });
  }

  // ================================
  // GET CATEGORY BY ID
  // ================================

  async findById(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },

      include: categoryInclude,
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  // ================================
  // CREATE CATEGORY
  // ================================

  async create(dto: CreateCategoryDto) {
    try {
      return await this.prisma.category.create({
        data: {
          name: dto.name.trim(),

          slug: this.generateSlug(dto.name),

          description: dto.description?.trim() || null,
        },

        include: categoryInclude,
      });
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  // ================================
  // UPDATE CATEGORY
  // ================================

  async update(id: string, dto: UpdateCategoryDto) {
    if (dto.name === undefined && dto.description === undefined) {
      throw new BadRequestException('At least one update field is required');
    }

    await this.findById(id);

    try {
      return await this.prisma.category.update({
        where: { id },

        data: {
          ...(dto.name !== undefined && {
            name: dto.name.trim(),

            slug: this.generateSlug(dto.name),
          }),

          ...(dto.description !== undefined && {
            description: dto.description?.trim() || null,
          }),
        },

        include: categoryInclude,
      });
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  // ================================
  // GENERATE CATEGORY SLUG
  // ================================

  private generateSlug(name: string): string {
    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    if (!slug) {
      throw new BadRequestException(
        'Category name cannot generate a valid slug',
      );
    }

    return slug;
  }

  // ================================
  // HANDLE DATABASE ERRORS
  // ================================

  private handleDatabaseError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ConflictException('Category name or slug already exists');
      }

      if (error.code === 'P2025') {
        throw new NotFoundException('Category not found');
      }
    }

    throw error;
  }
}
