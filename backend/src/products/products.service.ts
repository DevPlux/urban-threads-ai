import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { Prisma, ProductStatus, StockMovementType } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service.js';

import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { CreateVariantDto } from './dto/create-variant.dto.js';

// ================================
// PRODUCT RELATION CONFIGURATION
// ================================

const productInclude = {
  category: true,

  variants: {
    where: {
      isActive: true,
    },

    include: {
      inventory: true,
    },
  },
} satisfies Prisma.ProductInclude;

type ProductWithRelations = Prisma.ProductGetPayload<{
  include: typeof productInclude;
}>;

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  // ================================
  // STOCK STATUS CALCULATION
  // ================================

  async findAll() {
    const products = await this.prisma.product.findMany({
      where: {
        status: 'ACTIVE',
      },

      include: productInclude,

      orderBy: {
        name: 'asc',
      },
    });

    return products.map((product) => this.formatProduct(product));
  }

  // ================================
  // PRODUCT RESPONSE FORMATTER
  // ================================

  async findById(id: string) {
    const product = await this.prisma.product.findFirst({
      where: {
        id,
        status: 'ACTIVE',
      },

      include: productInclude,
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return this.formatProduct(product);
  }

  // ================================
  // GET ALL ACTIVE PRODUCTS
  // ================================

  async search(query: string) {
    const keyword = query.trim();

    if (!keyword) {
      return this.findAll();
    }

    const products = await this.prisma.product.findMany({
      where: {
        status: 'ACTIVE',

        OR: [
          {
            name: {
              contains: keyword,
              mode: 'insensitive',
            },
          },
          {
            productCode: {
              contains: keyword,
              mode: 'insensitive',
            },
          },
          {
            description: {
              contains: keyword,
              mode: 'insensitive',
            },
          },
          {
            category: {
              name: {
                contains: keyword,
                mode: 'insensitive',
              },
            },
          },
        ],
      },

      include: productInclude,

      orderBy: {
        name: 'asc',
      },
    });

    return products.map((product) => this.formatProduct(product));
  }

  // ================================
  // GET PRODUCT BY ID
  // ================================

  async findVariantBySku(sku: string) {
    const variant = await this.prisma.productVariant.findFirst({
      where: {
        sku: sku.trim().toUpperCase(),
        isActive: true,

        product: {
          status: 'ACTIVE',
        },
      },

      include: {
        product: true,
        inventory: true,
      },
    });

    if (!variant) {
      throw new NotFoundException('Product variant not found');
    }

    const inventory = variant.inventory;

    const availableStock = inventory
      ? inventory.quantity - inventory.reservedStock
      : null;

    return {
      id: variant.id,
      productId: variant.product.id,
      productCode: variant.product.productCode,
      productName: variant.product.name,
      sku: variant.sku,
      color: variant.color,
      size: variant.size,
      material: variant.product.material,

      price: (variant.price ?? variant.product.basePrice).toFixed(2),

      currency: 'LKR',
      availableStock,

      stockStatus: this.getStockStatus(
        availableStock,
        inventory?.lowStockLevel ?? 5,
      ),
    };
  }

  // ================================
  // SEARCH PRODUCTS
  // ================================

  async findAllForManagement() {
    const products = await this.prisma.product.findMany({
      include: {
        ...productInclude,
        variants: {
          include: {
            inventory: true,
          },
        },
      },

      orderBy: {
        createdAt: 'desc',
      },
    });

    return products.map((product) => this.formatProduct(product));
  }

  // ================================
  // GET PRODUCT VARIANT BY SKU
  // ================================

  async create(dto: CreateProductDto) {
    const category = await this.prisma.category.findUnique({
      where: {
        id: dto.categoryId,
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    try {
      const product = await this.prisma.product.create({
        data: {
          productCode: dto.productCode,
          name: dto.name,
          slug: this.generateSlug(dto.name),
          description: dto.description,
          material: dto.material ?? null,
          basePrice: new Prisma.Decimal(dto.basePrice),
          imageUrl: dto.imageUrl ?? null,
          categoryId: dto.categoryId,
          status: ProductStatus.ACTIVE,
        },

        include: productInclude,
      });

      return this.formatProduct(product);
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }
  // ================================
  // GENERATE PRODUCT SLUG
  // ================================

  async update(id: string, dto: UpdateProductDto) {
    if (dto.categoryId !== undefined) {
      const category = await this.prisma.category.findUnique({
        where: {
          id: dto.categoryId,
        },
      });

      if (!category) {
        throw new NotFoundException('Category not found');
      }
    }

    try {
      const product = await this.prisma.product.update({
        where: { id },

        data: {
          ...(dto.name !== undefined && {
            name: dto.name,
            slug: this.generateSlug(dto.name),
          }),

          ...(dto.description !== undefined && {
            description: dto.description,
          }),

          ...(dto.material !== undefined && {
            material: dto.material,
          }),

          ...(dto.basePrice !== undefined && {
            basePrice: new Prisma.Decimal(dto.basePrice),
          }),

          ...(dto.imageUrl !== undefined && {
            imageUrl: dto.imageUrl,
          }),

          ...(dto.categoryId !== undefined && {
            categoryId: dto.categoryId,
          }),

          ...(dto.status !== undefined && {
            status: dto.status,
          }),
        },

        include: productInclude,
      });

      return this.formatProduct(product);
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  // ================================
  // HANDLE DATABASE ERRORS
  // ================================

  async createVariant(productId: string, dto: CreateVariantDto) {
    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const product = await tx.product.findUnique({
            where: {
              id: productId,
            },
          });

          if (!product) {
            throw new NotFoundException('Product not found');
          }

          if (product.status === ProductStatus.ARCHIVED) {
            throw new BadRequestException(
              'Cannot add variants to an archived product',
            );
          }

          const color = dto.color
            .split(' ')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');

          const existingVariant = await tx.productVariant.findFirst({
            where: {
              productId,
              size: dto.size,
              color: {
                equals: color,
                mode: 'insensitive',
              },
            },
          });

          if (existingVariant) {
            throw new ConflictException(
              'This color and size combination already exists',
            );
          }

          const sku = this.generateSku(product.productCode, color, dto.size);

          const initialStock = dto.initialStock ?? 0;

          const variant = await tx.productVariant.create({
            data: {
              productId,
              sku,
              color,
              size: dto.size,

              price: dto.price == null ? null : new Prisma.Decimal(dto.price),

              isActive: true,
            },
          });

          // Initialize inventory automatically

          const inventory = await tx.inventory.create({
            data: {
              variantId: variant.id,
              quantity: initialStock,
              reservedStock: 0,
              lowStockLevel: dto.lowStockLevel ?? 5,
            },
          });

          // Record initial inventory movement

          if (initialStock > 0) {
            await tx.stockMovement.create({
              data: {
                inventoryId: inventory.id,
                type: StockMovementType.STOCK_IN,
                quantityDelta: initialStock,
                reservedDelta: 0,
                previousStock: 0,
                newStock: initialStock,
                reason: 'Initial variant stock',
              },
            });
          }

          return {
            message: 'Product variant created successfully',

            variant: {
              ...variant,
              price: (variant.price ?? product.basePrice).toFixed(2),
              currency: 'LKR',
            },

            inventory: {
              ...inventory,
              availableStock: initialStock,
            },
          };
        },

        {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,

          maxWait: 5000,
          timeout: 15000,
        },
      );
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  // ================================
  // MANAGEMENT PRODUCT LIST
  // ================================

  async archive(id: string) {
    try {
      const product = await this.prisma.product.update({
        where: { id },

        data: {
          status: ProductStatus.ARCHIVED,
        },

        include: productInclude,
      });

      return {
        message: 'Product archived successfully',
        product: this.formatProduct(product),
      };
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  // ================================
  // CREATE PRODUCT
  // ================================

  private getStockStatus(availableStock: number | null, lowStockLevel: number) {
    if (availableStock === null) {
      return 'UNKNOWN';
    }

    if (availableStock === 0) {
      return 'OUT_OF_STOCK';
    }

    if (availableStock <= lowStockLevel) {
      return 'LOW_STOCK';
    }

    return 'AVAILABLE';
  }

  // ================================
  // UPDATE PRODUCT
  // ================================

  private formatProduct(product: ProductWithRelations) {
    return {
      id: product.id,
      productCode: product.productCode,
      name: product.name,
      slug: product.slug,
      description: product.description,
      material: product.material,
      imageUrl: product.imageUrl,
      basePrice: product.basePrice.toFixed(2),
      currency: 'LKR',
      status: product.status,

      category: {
        id: product.category.id,
        name: product.category.name,
        slug: product.category.slug,
      },

      variants: product.variants.map((variant) => {
        const inventory = variant.inventory;

        const availableStock = inventory
          ? inventory.quantity - inventory.reservedStock
          : null;

        return {
          id: variant.id,
          sku: variant.sku,
          color: variant.color,
          size: variant.size,

          price: (variant.price ?? product.basePrice).toFixed(2),

          availableStock,

          stockStatus: this.getStockStatus(
            availableStock,
            inventory?.lowStockLevel ?? 5,
          ),
        };
      }),

      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }

  // ================================
  // GENERATE VARIANT SKU
  // ================================

  private generateSlug(name: string): string {
    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    if (!slug) {
      throw new BadRequestException(
        'Product name cannot generate a valid slug',
      );
    }

    return slug;
  }

  // ================================
  // CREATE PRODUCT VARIANT
  // ================================

  private handleDatabaseError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ConflictException(
          'Product code, slug, SKU or variant already exists',
        );
      }

      if (error.code === 'P2025') {
        throw new NotFoundException('Required record not found');
      }

      if (error.code === 'P2003') {
        throw new BadRequestException('Invalid related record');
      }

      if (error.code === 'P2034') {
        throw new ConflictException(
          'Concurrent modification detected. Try again.',
        );
      }
    }

    throw error;
  }

  // ================================
  // ARCHIVE PRODUCT
  // ================================

  private generateSku(
    productCode: string,
    color: string,
    size: string,
  ): string {
    const colorCodes: Record<string, string> = {
      black: 'BLK',
      white: 'WHT',
      grey: 'GRY',
      gray: 'GRY',
      beige: 'BGE',
      navy: 'NVY',
      red: 'RED',
      blue: 'BLU',
      green: 'GRN',
      yellow: 'YLW',
      brown: 'BRN',
      pink: 'PNK',
    };

    const normalizedColor = color.toLowerCase().trim();

    const colorCode =
      colorCodes[normalizedColor] ??
      normalizedColor.toUpperCase().replace(/[^A-Z0-9]+/g, '-');

    return `${productCode}-${colorCode}-${size}`;
  }
}
