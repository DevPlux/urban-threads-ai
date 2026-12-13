import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { Prisma, StockMovementType } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service.js';

import {
  AdjustStockDto,
  StockAdjustmentOperation,
} from './dto/adjust-stock.dto.js';

// ================================
// INVENTORY RELATIONS
// ================================

const inventoryInclude = {
  variant: {
    include: {
      product: {
        include: {
          category: true,
        },
      },
    },
  },
} satisfies Prisma.InventoryInclude;

type InventoryWithRelations = Prisma.InventoryGetPayload<{
  include: typeof inventoryInclude;
}>;

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  // ================================
  // STOCK STATUS
  // ================================

  async findAll() {
    const inventory = await this.prisma.inventory.findMany({
      include: inventoryInclude,

      orderBy: {
        variant: {
          sku: 'asc',
        },
      },
    });

    return inventory.map((item) => this.formatInventory(item));
  }

  // ================================
  // FORMAT INVENTORY RESPONSE
  // ================================

  async findById(id: string) {
    const inventory = await this.prisma.inventory.findUnique({
      where: {
        id,
      },

      include: inventoryInclude,
    });

    if (!inventory) {
      throw new NotFoundException('Inventory record not found');
    }

    return this.formatInventory(inventory);
  }

  // ================================
  // GET ALL INVENTORY
  // ================================

  async findBySku(sku: string) {
    const inventory = await this.prisma.inventory.findFirst({
      where: {
        variant: {
          sku: sku.trim().toUpperCase(),
        },
      },

      include: inventoryInclude,
    });

    if (!inventory) {
      throw new NotFoundException('Inventory record not found');
    }

    return this.formatInventory(inventory);
  }

  // ================================
  // GET INVENTORY BY ID
  // ================================

  async findLowStock() {
    const inventory = await this.findAll();

    return inventory.filter(
      (item) =>
        item.isActive &&
        item.productStatus === 'ACTIVE' &&
        item.stockStatus === 'LOW_STOCK',
    );
  }

  // ================================
  // GET INVENTORY BY SKU
  // ================================

  async findOutOfStock() {
    const inventory = await this.findAll();

    return inventory.filter(
      (item) =>
        item.isActive &&
        item.productStatus === 'ACTIVE' &&
        item.stockStatus === 'OUT_OF_STOCK',
    );
  }

  // ================================
  // LOW STOCK PRODUCTS
  // ================================

  async getSummary() {
    const inventory = await this.findAll();

    const activeInventory = inventory.filter(
      (item) => item.isActive && item.productStatus === 'ACTIVE',
    );

    const totalQuantity = activeInventory.reduce(
      (sum, item) => sum + item.quantity,
      0,
    );

    const totalReserved = activeInventory.reduce(
      (sum, item) => sum + item.reservedStock,
      0,
    );

    const totalAvailable = activeInventory.reduce(
      (sum, item) => sum + item.availableStock,
      0,
    );

    const availableVariants = activeInventory.filter(
      (item) => item.stockStatus === 'AVAILABLE',
    ).length;

    const lowStockVariants = activeInventory.filter(
      (item) => item.stockStatus === 'LOW_STOCK',
    ).length;

    const outOfStockVariants = activeInventory.filter(
      (item) => item.stockStatus === 'OUT_OF_STOCK',
    ).length;

    return {
      totalInventoryRecords: inventory.length,
      activeVariants: activeInventory.length,

      totalQuantity,
      totalReserved,
      totalAvailable,

      availableVariants,
      lowStockVariants,
      outOfStockVariants,

      generatedAt: new Date(),
    };
  }

  // ================================
  // OUT OF STOCK PRODUCTS
  // ================================

  async findStockMovements(inventoryId: string) {
    const inventory = await this.prisma.inventory.findUnique({
      where: {
        id: inventoryId,
      },

      select: {
        id: true,
      },
    });

    if (!inventory) {
      throw new NotFoundException('Inventory record not found');
    }

    return this.prisma.stockMovement.findMany({
      where: {
        inventoryId,
      },

      orderBy: {
        createdAt: 'desc',
      },

      take: 100,
    });
  }

  // ================================
  // INVENTORY DASHBOARD SUMMARY
  // ================================

  async adjustStock(inventoryId: string, dto: AdjustStockDto) {
    // Stock-in and stock-out require
    // a positive quantity.

    if (
      dto.operation !== StockAdjustmentOperation.ADJUSTMENT &&
      dto.quantity <= 0
    ) {
      throw new BadRequestException(
        'Stock-in and stock-out quantities must be greater than zero',
      );
    }

    try {
      return await this.prisma.$transaction(
        async (tx) => {
          // Retrieve current inventory

          const inventory = await tx.inventory.findUnique({
            where: {
              id: inventoryId,
            },

            include: inventoryInclude,
          });

          if (!inventory) {
            throw new NotFoundException('Inventory record not found');
          }

          const previousStock = inventory.quantity;

          let newStock: number;

          let movementType: StockMovementType;

          // ================================
          // CALCULATE NEW STOCK
          // ================================

          switch (dto.operation) {
            case StockAdjustmentOperation.STOCK_IN:
              newStock = previousStock + dto.quantity;

              movementType = StockMovementType.STOCK_IN;

              break;

            case StockAdjustmentOperation.STOCK_OUT:
              newStock = previousStock - dto.quantity;

              movementType = StockMovementType.STOCK_OUT;

              break;

            case StockAdjustmentOperation.ADJUSTMENT:
              newStock = dto.quantity;

              movementType = StockMovementType.ADJUSTMENT;

              break;

            default:
              throw new BadRequestException('Invalid stock operation');
          }

          // ================================
          // VALIDATE NEW STOCK
          // ================================

          if (newStock < 0) {
            throw new BadRequestException('Insufficient physical stock');
          }

          if (newStock > 2147483647) {
            throw new BadRequestException(
              'Stock quantity exceeds database limit',
            );
          }

          if (newStock < inventory.reservedStock) {
            throw new BadRequestException(
              'Stock cannot be reduced below reserved quantity',
            );
          }

          if (newStock === previousStock) {
            throw new BadRequestException(
              'Stock adjustment does not change inventory',
            );
          }

          const quantityDelta = newStock - previousStock;

          // ================================
          // UPDATE INVENTORY
          // ================================

          const updatedInventory = await tx.inventory.update({
            where: {
              id: inventoryId,
            },

            data: {
              quantity: newStock,
            },

            include: inventoryInclude,
          });

          // ================================
          // CREATE AUDIT RECORD
          // ================================

          const stockMovement = await tx.stockMovement.create({
            data: {
              inventoryId,

              type: movementType,

              quantityDelta,

              reservedDelta: 0,

              previousStock,

              newStock,

              reason: dto.reason,

              reference: dto.reference ?? null,
            },
          });

          // ================================
          // RETURN RESPONSE
          // ================================

          return {
            message: 'Stock adjusted successfully',

            inventory: this.formatInventory(updatedInventory),

            movement: stockMovement,
          };
        },

        {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,

          maxWait: 5000,

          timeout: 15000,
        },
      );
    } catch (error) {
      // Handle concurrent transaction conflicts

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2034'
      ) {
        throw new ConflictException(
          'Inventory was modified concurrently. Refresh and try again.',
        );
      }

      throw error;
    }
  }

  // ================================
  // STOCK MOVEMENT HISTORY
  // ================================

  private getStockStatus(availableStock: number, lowStockLevel: number) {
    if (availableStock === 0) {
      return 'OUT_OF_STOCK';
    }

    if (availableStock <= lowStockLevel) {
      return 'LOW_STOCK';
    }

    return 'AVAILABLE';
  }

  // ================================
  // CONTROLLED STOCK ADJUSTMENT
  // ================================

  private formatInventory(inventory: InventoryWithRelations) {
    const availableStock = inventory.quantity - inventory.reservedStock;

    const variant = inventory.variant;
    const product = variant.product;

    return {
      id: inventory.id,

      productId: product.id,
      productCode: product.productCode,
      productName: product.name,
      category: product.category.name,
      productStatus: product.status,

      variantId: variant.id,
      sku: variant.sku,
      color: variant.color,
      size: variant.size,
      isActive: variant.isActive,

      price: (variant.price ?? product.basePrice).toFixed(2),

      currency: 'LKR',

      quantity: inventory.quantity,
      reservedStock: inventory.reservedStock,
      availableStock,
      lowStockLevel: inventory.lowStockLevel,

      stockStatus: this.getStockStatus(availableStock, inventory.lowStockLevel),

      createdAt: inventory.createdAt,
      updatedAt: inventory.updatedAt,
    };
  }
}
