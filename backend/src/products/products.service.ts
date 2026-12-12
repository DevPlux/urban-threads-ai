import {
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { Prisma } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service.js';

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
    constructor(
        private readonly prisma: PrismaService,
    ) {}

    // ================================
    // STOCK STATUS CALCULATION
    // ================================

    private getStockStatus(
        availableStock: number | null,
        lowStockLevel: number,
    ) {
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
    // PRODUCT RESPONSE FORMATTER
    // ================================

    private formatProduct(
        product: ProductWithRelations,
    ) {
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

                    price: (
                        variant.price ?? product.basePrice
                    ).toFixed(2),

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
    // GET ALL ACTIVE PRODUCTS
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

        return products.map((product) =>
            this.formatProduct(product),
        );
    }

    // ================================
    // GET PRODUCT BY ID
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
    // SEARCH PRODUCTS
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

        return products.map((product) =>
            this.formatProduct(product),
        );
    }

    // ================================
    // GET PRODUCT VARIANT BY SKU
    // ================================

    async findVariantBySku(sku: string) {
        const variant =
            await this.prisma.productVariant.findFirst({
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
            throw new NotFoundException(
                'Product variant not found',
            );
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

            price: (
                variant.price ?? variant.product.basePrice
            ).toFixed(2),

            currency: 'LKR',
            availableStock,

            stockStatus: this.getStockStatus(
                availableStock,
                inventory?.lowStockLevel ?? 5,
            ),
        };
    }
}
