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

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  // ================================
  // GENERATE CATEGORY SLUG
  // ================================

  async findAll() {
    return this.prisma.category.findMany({
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },

      orderBy: {
        name: 'asc',
      },
    });
  }

  // ================================
  // HANDLE DATABASE ERRORS
  // ================================

  async findById(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },

      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  // ================================
  // GET ALL CATEGORIES
  // ================================

  async create(dto: CreateCategoryDto) {
    try {
      return await this.prisma.category.create({
        data: {
          name: dto.name.trim(),
          slug: this.generateSlug(dto.name),
          description: dto.description ?? null,
        },
      });
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  // ================================
  // GET CATEGORY BY ID
  // ================================

  async update(id: string, dto: UpdateCategoryDto) {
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
            description: dto.description,
          }),
        },
      });
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  // ================================
  // CREATE CATEGORY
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
  // UPDATE CATEGORY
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
