import {
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { Prisma } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service.js';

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

type InventoryWithRelations =
    Prisma.InventoryGetPayload<{
        include: typeof inventoryInclude;
    }>;

@Injectable()
export class InventoryService {
    constructor(
        private readonly prisma: PrismaService,
    ) {}

    // ================================
    // STOCK STATUS
    // ================================

    private getStockStatus(
        availableStock: number,
        lowStockLevel: number,
    ) {
        if (availableStock === 0) {
            return 'OUT_OF_STOCK';
        }

        if (availableStock <= lowStockLevel) {
            return 'LOW_STOCK';
        }

        return 'AVAILABLE';
    }

    // ================================
    // FORMAT INVENTORY RESPONSE
    // ================================

    private formatInventory(
        inventory: InventoryWithRelations,
    ) {
        const availableStock =
            inventory.quantity - inventory.reservedStock;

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

            price: (
                variant.price ?? product.basePrice
            ).toFixed(2),

            currency: 'LKR',

            quantity: inventory.quantity,
            reservedStock: inventory.reservedStock,
            availableStock,
            lowStockLevel: inventory.lowStockLevel,

            stockStatus: this.getStockStatus(
                availableStock,
                inventory.lowStockLevel,
            ),

            createdAt: inventory.createdAt,
            updatedAt: inventory.updatedAt,
        };
    }

    // ================================
    // GET ALL INVENTORY
    // ================================

    async findAll() {
        const inventory =
            await this.prisma.inventory.findMany({
                include: inventoryInclude,

                orderBy: {
                    variant: {
                        sku: 'asc',
                    },
                },
            });

        return inventory.map((item) =>
            this.formatInventory(item),
        );
    }

    // ================================
    // GET INVENTORY BY ID
    // ================================

    async findById(id: string) {
        const inventory =
            await this.prisma.inventory.findUnique({
                where: {
                    id,
                },

                include: inventoryInclude,
            });

        if (!inventory) {
            throw new NotFoundException(
                'Inventory record not found',
            );
        }

        return this.formatInventory(inventory);
    }

    // ================================
    // GET INVENTORY BY SKU
    // ================================

    async findBySku(sku: string) {
        const inventory =
            await this.prisma.inventory.findFirst({
                where: {
                    variant: {
                        sku: sku.trim().toUpperCase(),
                    },
                },

                include: inventoryInclude,
            });

        if (!inventory) {
            throw new NotFoundException(
                'Inventory record not found',
            );
        }

        return this.formatInventory(inventory);
    }

    // ================================
    // LOW STOCK PRODUCTS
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
    // OUT OF STOCK PRODUCTS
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

        const activeInventory = inventory.filter(
            (item) =>
                item.isActive &&
                item.productStatus === 'ACTIVE',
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

        const availableVariants =
            activeInventory.filter(
                (item) => item.stockStatus === 'AVAILABLE',
            ).length;

        const lowStockVariants =
            activeInventory.filter(
                (item) => item.stockStatus === 'LOW_STOCK',
            ).length;

        const outOfStockVariants =
            activeInventory.filter(
                (item) =>
                    item.stockStatus === 'OUT_OF_STOCK',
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
    // STOCK MOVEMENT HISTORY
    // ================================

    async findStockMovements(inventoryId: string) {
        const inventory =
            await this.prisma.inventory.findUnique({
                where: {
                    id: inventoryId,
                },

                select: {
                    id: true,
                },
            });

        if (!inventory) {
            throw new NotFoundException(
                'Inventory record not found',
            );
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
}
