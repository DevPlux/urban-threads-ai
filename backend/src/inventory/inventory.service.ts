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
  // INVENTORY DASHBOARD SUMMARY
  // ================================

  async getSummary() {
    const inventory = await this.findAll();

    // ================================
    // ACTIVE CATALOGUE INVENTORY
    // ================================

    const activeInventory = inventory.filter(
      (item) => item.isActive && item.productStatus === 'ACTIVE',
    );

    // ================================
    // EXCLUDED INVENTORY
    // ================================

    const excludedInventory = inventory.filter(
      (item) => !item.isActive || item.productStatus !== 'ACTIVE',
    );

    // ================================
    // WAREHOUSE TOTALS
    // ================================

    const totalPhysicalStock = inventory.reduce(
      (sum, item) => sum + item.quantity,
      0,
    );

    const totalWarehouseReservedStock = inventory.reduce(
      (sum, item) => sum + item.reservedStock,
      0,
    );

    const totalWarehouseAvailableStock =
      totalPhysicalStock - totalWarehouseReservedStock;

    // ================================
    // ACTIVE INVENTORY TOTALS
    // ================================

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

    // ================================
    // EXCLUDED INVENTORY TOTALS
    // ================================

    const excludedPhysicalStock = excludedInventory.reduce(
      (sum, item) => sum + item.quantity,
      0,
    );

    const excludedReservedStock = excludedInventory.reduce(
      (sum, item) => sum + item.reservedStock,
      0,
    );

    const excludedAvailableStock =
      excludedPhysicalStock - excludedReservedStock;

    // ================================
    // STOCK HEALTH
    // ================================

    const availableVariants = activeInventory.filter(
      (item) => item.stockStatus === 'AVAILABLE',
    ).length;

    const lowStockVariants = activeInventory.filter(
      (item) => item.stockStatus === 'LOW_STOCK',
    ).length;

    const outOfStockVariants = activeInventory.filter(
      (item) => item.stockStatus === 'OUT_OF_STOCK',
    ).length;

    const sellableVariants = activeInventory.filter(
      (item) => item.availableStock > 0,
    ).length;

    // ================================
    // PRODUCT AND VARIANT STATUS
    // ================================

    const inactiveVariantRecords = inventory.filter(
      (item) => !item.isActive,
    ).length;

    const inactiveProductRecords = inventory.filter(
      (item) => item.productStatus === 'INACTIVE',
    ).length;

    const archivedProductRecords = inventory.filter(
      (item) => item.productStatus === 'ARCHIVED',
    ).length;

    // ================================
    // SUMMARY RESPONSE
    // ================================

    return {
      // Existing response contract

      totalInventoryRecords: inventory.length,
      activeVariants: activeInventory.length,

      totalQuantity,
      totalReserved,
      totalAvailable,

      availableVariants,
      lowStockVariants,
      outOfStockVariants,

      // Extended warehouse statistics

      totalPhysicalStock,
      totalWarehouseReservedStock,
      totalWarehouseAvailableStock,

      // Sellable inventory

      totalSellableStock: totalAvailable,
      sellableVariants,

      // Excluded inventory

      excludedInventoryRecords: excludedInventory.length,

      excludedPhysicalStock,
      excludedReservedStock,
      excludedAvailableStock,

      // Lifecycle statistics

      inactiveVariantRecords,
      inactiveProductRecords,
      archivedProductRecords,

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

  // ================================
  // FORMAT INVENTORY RESPONSE
  // ================================

  private formatInventory(inventory: InventoryWithRelations) {
    const availableStock = inventory.quantity - inventory.reservedStock;

    const variant = inventory.variant;
    const product = variant.product;

    // ================================
    // CATALOGUE ELIGIBILITY
    // ================================

    const isCatalogueActive = product.status === 'ACTIVE' && variant.isActive;

    const sellableStock = isCatalogueActive ? availableStock : 0;

    const isSellable = sellableStock > 0;

    // ================================
    // RESPONSE
    // ================================

    return {
      id: inventory.id,

      // Product information

      productId: product.id,
      productCode: product.productCode,
      productName: product.name,

      category: product.category.name,
      categoryId: product.category.id,

      productStatus: product.status,
      imageUrl: product.imageUrl,

      // Variant information

      variantId: variant.id,
      sku: variant.sku,
      color: variant.color,
      size: variant.size,
      isActive: variant.isActive,

      // Pricing

      price: (variant.price ?? product.basePrice).toFixed(2),

      currency: 'LKR',

      // Inventory quantities

      quantity: inventory.quantity,
      reservedStock: inventory.reservedStock,
      availableStock,
      lowStockLevel: inventory.lowStockLevel,

      // Stock health

      stockStatus: this.getStockStatus(availableStock, inventory.lowStockLevel),

      // Catalogue eligibility

      isCatalogueActive,
      isSellable,
      sellableStock,

      // Timestamps

      createdAt: inventory.createdAt,
      updatedAt: inventory.updatedAt,
    };
  }
}
