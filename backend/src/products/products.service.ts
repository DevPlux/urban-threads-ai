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
import { UpdateVariantDto } from './dto/update-variant.dto.js';
import { UpdateVariantStatusDto } from './dto/update-variant-status.dto.js';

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

const managementProductInclude = {
  category: true,

  variants: {
    include: {
      inventory: true,
    },

    orderBy: [
      {
        color: 'asc',
      },
      {
        size: 'asc',
      },
    ],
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
  // MANAGEMENT PRODUCT DETAILS
  // ================================

  async findByIdForManagement(id: string) {
    const product = await this.prisma.product.findUnique({
      where: {
        id,
      },

      include: {
        ...productInclude,

        variants: {
          include: {
            inventory: true,
          },

          orderBy: [
            {
              color: 'asc',
            },
            {
              size: 'asc',
            },
          ],
        },
      },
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

  // ================================
  // UPDATE PRODUCT
  // ================================

  async update(id: string, dto: UpdateProductDto) {
    try {
      return await this.prisma.$transaction(
        async (tx) => {
          // ================================
          // FIND EXISTING PRODUCT
          // ================================

          const existingProduct = await tx.product.findUnique({
            where: {
              id,
            },

            select: {
              id: true,
              status: true,
            },
          });

          if (!existingProduct) {
            throw new NotFoundException('Product not found');
          }

          // ================================
          // CATEGORY VALIDATION
          // ================================

          if (dto.categoryId !== undefined) {
            const category = await tx.category.findUnique({
              where: {
                id: dto.categoryId,
              },

              select: {
                id: true,
              },
            });

            if (!category) {
              throw new NotFoundException('Category not found');
            }
          }

          // ================================
          // STATUS TRANSITION VALIDATION
          // ================================

          if (dto.status !== undefined) {
            await this.validateStatusTransition(
              tx,
              id,
              existingProduct.status,
              dto.status,
            );
          }

          // ================================
          // BUILD UPDATE DATA
          // ================================

          const data: Prisma.ProductUncheckedUpdateInput = {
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
          };

          // ================================
          // REJECT EMPTY UPDATES
          // ================================

          if (Object.keys(data).length === 0) {
            throw new BadRequestException(
              'At least one update field is required',
            );
          }

          // ================================
          // UPDATE PRODUCT
          // ================================

          const product = await tx.product.update({
            where: {
              id,
            },

            data,

            include: managementProductInclude,
          });

          return this.formatProduct(product);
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
  // UPDATE PRODUCT VARIANT
  // ================================

  async updateVariant(
    productId: string,
    variantId: string,
    dto: UpdateVariantDto,
  ) {
    if (dto.price === undefined && dto.lowStockLevel === undefined) {
      throw new BadRequestException('At least one update field is required');
    }

    try {
      return await this.prisma.$transaction(
        async (tx) => {
          // ================================
          // FIND VARIANT
          // ================================

          const variant = await tx.productVariant.findFirst({
            where: {
              id: variantId,
              productId,
            },

            include: {
              product: true,
              inventory: true,
            },
          });

          if (!variant) {
            throw new NotFoundException('Product variant not found');
          }

          // ================================
          // PRODUCT STATUS VALIDATION
          // ================================

          if (variant.product.status === ProductStatus.ARCHIVED) {
            throw new BadRequestException(
              'Cannot update variants of an archived product',
            );
          }

          // ================================
          // INVENTORY VALIDATION
          // ================================

          if (dto.lowStockLevel !== undefined && !variant.inventory) {
            throw new ConflictException('Variant inventory record is missing');
          }

          // ================================
          // UPDATE VARIANT PRICING
          // ================================

          if (dto.price !== undefined) {
            await tx.productVariant.update({
              where: {
                id: variantId,
              },

              data: {
                price:
                  dto.price === null ? null : new Prisma.Decimal(dto.price),
              },
            });
          }

          // ================================
          // UPDATE LOW STOCK THRESHOLD
          // ================================

          if (dto.lowStockLevel !== undefined && variant.inventory) {
            await tx.inventory.update({
              where: {
                id: variant.inventory.id,
              },

              data: {
                lowStockLevel: dto.lowStockLevel,
              },
            });
          }

          // ================================
          // RETRIEVE UPDATED VARIANT
          // ================================

          const updatedVariant = await tx.productVariant.findUniqueOrThrow({
            where: {
              id: variantId,
            },

            include: {
              product: true,
              inventory: true,
            },
          });

          return {
            message: 'Product variant updated successfully',

            variant: this.formatManagedVariant(updatedVariant),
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
  // UPDATE VARIANT ACTIVITY STATUS
  // ================================

  async updateVariantStatus(
    productId: string,
    variantId: string,
    dto: UpdateVariantStatusDto,
  ) {
    try {
      return await this.prisma.$transaction(
        async (tx) => {
          // ================================
          // FIND VARIANT
          // ================================

          const variant = await tx.productVariant.findFirst({
            where: {
              id: variantId,
              productId,
            },

            include: {
              product: true,
              inventory: true,
            },
          });

          if (!variant) {
            throw new NotFoundException('Product variant not found');
          }

          // ================================
          // REACTIVATION VALIDATION
          // ================================

          if (
            dto.isActive &&
            variant.product.status === ProductStatus.ARCHIVED
          ) {
            throw new BadRequestException(
              'Cannot activate a variant of an archived product',
            );
          }

          // ================================
          // INVENTORY VALIDATION
          // ================================

          if (!variant.inventory) {
            throw new ConflictException('Variant inventory record is missing');
          }

          // ================================
          // RESERVED STOCK PROTECTION
          // ================================

          if (!dto.isActive && variant.inventory.reservedStock > 0) {
            throw new ConflictException(
              'Cannot deactivate a variant with reserved stock',
            );
          }

          // ================================
          // UNCHANGED STATUS
          // ================================

          if (variant.isActive === dto.isActive) {
            return {
              message: dto.isActive
                ? 'Product variant is already active'
                : 'Product variant is already inactive',

              variant: this.formatManagedVariant(variant),
            };
          }

          // ================================
          // UPDATE VARIANT STATUS
          // ================================

          const updatedVariant = await tx.productVariant.update({
            where: {
              id: variantId,
            },

            data: {
              isActive: dto.isActive,
            },

            include: {
              product: true,
              inventory: true,
            },
          });

          // ================================
          // SUCCESS RESPONSE
          // ================================

          return {
            message: dto.isActive
              ? 'Product variant activated successfully'
              : 'Product variant deactivated successfully',

            variant: this.formatManagedVariant(updatedVariant),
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
  // ARCHIVE PRODUCT
  // ================================

  async archive(id: string) {
    return this.changeProductStatus(id, ProductStatus.ARCHIVED);
  }

  // ================================
  // REACTIVATE PRODUCT
  // ================================

  async reactivate(id: string) {
    return this.changeProductStatus(id, ProductStatus.ACTIVE);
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
  // MANAGED VARIANT RESPONSE FORMATTER
  // ================================

  private formatManagedVariant(
    variant: Prisma.ProductVariantGetPayload<{
      include: {
        product: true;
        inventory: true;
      };
    }>,
  ) {
    const inventory = variant.inventory;

    const availableStock = inventory
      ? inventory.quantity - inventory.reservedStock
      : null;

    return {
      id: variant.id,

      productId: variant.productId,

      productCode: variant.product.productCode,

      sku: variant.sku,

      color: variant.color,

      size: variant.size,

      isActive: variant.isActive,

      // ================================
      // PRICING
      // ================================

      price: (variant.price ?? variant.product.basePrice).toFixed(2),

      customPrice: variant.price?.toFixed(2) ?? null,

      usesBasePrice: variant.price === null,

      currency: 'LKR',

      // ================================
      // INVENTORY
      // ================================

      availableStock,

      stockStatus: this.getStockStatus(
        availableStock,
        inventory?.lowStockLevel ?? 5,
      ),

      inventory: inventory
        ? {
            id: inventory.id,

            quantity: inventory.quantity,

            reservedStock: inventory.reservedStock,

            availableStock,

            lowStockLevel: inventory.lowStockLevel,
          }
        : null,

      // ================================
      // TIMESTAMPS
      // ================================

      createdAt: variant.createdAt,

      updatedAt: variant.updatedAt,
    };
  }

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

          // VARIANT STATUS

          isActive: variant.isActive,

          // PRICING

          price: (variant.price ?? product.basePrice).toFixed(2),

          customPrice: variant.price?.toFixed(2) ?? null,

          usesBasePrice: variant.price === null,

          // ================================
          // INVENTORY
          // ================================

          availableStock,

          stockStatus: this.getStockStatus(
            availableStock,
            inventory?.lowStockLevel ?? 5,
          ),

          lowStockLevel: inventory?.lowStockLevel ?? null,

          reservedStock: inventory?.reservedStock ?? null,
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

  // ================================
  // PRODUCT STATUS TRANSITION
  // ================================

  private async validateStatusTransition(
    tx: Prisma.TransactionClient,
    productId: string,
    currentStatus: ProductStatus,
    targetStatus: ProductStatus,
  ): Promise<void> {
    // Unchanged status requires no transition.

    if (currentStatus === targetStatus) {
      return;
    }

    // Prevent archived products from moving
    // directly into the inactive state.

    if (
      currentStatus === ProductStatus.ARCHIVED &&
      targetStatus === ProductStatus.INACTIVE
    ) {
      throw new BadRequestException(
        'Reactivate the archived product before marking it inactive',
      );
    }

    // Protect outstanding stock reservations.

    if (
      targetStatus === ProductStatus.ARCHIVED ||
      targetStatus === ProductStatus.INACTIVE
    ) {
      const reservation = await tx.inventory.findFirst({
        where: {
          variant: {
            productId,
          },

          reservedStock: {
            gt: 0,
          },
        },

        select: {
          id: true,

          reservedStock: true,

          variant: {
            select: {
              sku: true,
            },
          },
        },
      });

      if (reservation) {
        throw new ConflictException(
          `Cannot change product status while variant ${reservation.variant.sku} has reserved stock`,
        );
      }
    }
  }

  // ================================
  // PRODUCT LIFECYCLE ENGINE
  // ================================

  private async changeProductStatus(id: string, targetStatus: ProductStatus) {
    try {
      return await this.prisma.$transaction(
        async (tx) => {
          // ================================
          // FIND PRODUCT
          // ================================

          const product = await tx.product.findUnique({
            where: {
              id,
            },

            include: managementProductInclude,
          });

          if (!product) {
            throw new NotFoundException('Product not found');
          }

          // ================================
          // UNCHANGED STATUS
          // ================================

          if (product.status === targetStatus) {
            return {
              message:
                targetStatus === ProductStatus.ARCHIVED
                  ? 'Product is already archived'
                  : 'Product is already active',

              product: this.formatProduct(product),
            };
          }

          // ================================
          // VALIDATE TRANSITION
          // ================================

          await this.validateStatusTransition(
            tx,
            id,
            product.status,
            targetStatus,
          );

          // ================================
          // UPDATE STATUS
          // ================================

          const updatedProduct = await tx.product.update({
            where: {
              id,
            },

            data: {
              status: targetStatus,
            },

            include: managementProductInclude,
          });

          // ================================
          // SUCCESS RESPONSE
          // ================================

          return {
            message:
              targetStatus === ProductStatus.ARCHIVED
                ? 'Product archived successfully'
                : 'Product reactivated successfully',

            product: this.formatProduct(updatedProduct),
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
}
