import 'dotenv/config';

import {
    PrismaClient,
    ClothingSize,
    StockMovementType,
} from '@prisma/client';

const prisma = new PrismaClient();

// ================================
// SAMPLE PRODUCT DATA
// ================================

const products = [
    {
        code: 'UT-001',
        name: 'Oversized Cotton T-Shirt',
        slug: 'oversized-cotton-t-shirt',
        category: 'T-Shirts',
        categorySlug: 't-shirts',
        description: 'Relaxed-fit premium cotton T-shirt.',
        material: '100% Cotton',
        price: 2450,
        colors: ['Black', 'White'],
    },
    {
        code: 'UT-002',
        name: 'Essential Hoodie',
        slug: 'essential-hoodie',
        category: 'Hoodies',
        categorySlug: 'hoodies',
        description: 'Comfortable everyday pullover hoodie.',
        material: 'Cotton Blend',
        price: 4950,
        colors: ['Black', 'Grey'],
    },
    {
        code: 'UT-003',
        name: 'Urban Cargo Pants',
        slug: 'urban-cargo-pants',
        category: 'Trousers',
        categorySlug: 'trousers',
        description: 'Relaxed cargo pants with utility pockets.',
        material: 'Cotton Twill',
        price: 3950,
        colors: ['Black', 'Beige'],
    },
    {
        code: 'UT-004',
        name: 'Classic Polo T-Shirt',
        slug: 'classic-polo-t-shirt',
        category: 'T-Shirts',
        categorySlug: 't-shirts',
        description: 'Classic polo with a comfortable fit.',
        material: 'Cotton Pique',
        price: 2950,
        colors: ['Navy', 'White'],
    },
];

// ================================
// PRODUCT SIZES
// ================================

const sizes: ClothingSize[] = [
    ClothingSize.S,
    ClothingSize.M,
    ClothingSize.L,
    ClothingSize.XL,
];

// ================================
// COLOR CODES
// ================================

const colorCodes: Record<string, string> = {
    Black: 'BLK',
    White: 'WHT',
    Grey: 'GRY',
    Beige: 'BGE',
    Navy: 'NVY',
};

// ================================
// INITIAL STOCK GENERATOR
// ================================

function getInitialStock(
    productIndex: number,
    colorIndex: number,
    sizeIndex: number,
): number {
    const firstProductStock = [
        [8, 12, 0, 6],
        [10, 5, 9, 0],
    ];

    if (productIndex === 0) {
        return firstProductStock[colorIndex][sizeIndex];
    }

    return (
        (productIndex * 7 +
            colorIndex * 3 +
            sizeIndex * 5) %
        21
    );
}

// ================================
// MAIN SEED FUNCTION
// ================================

async function main() {
    console.log('Seeding Urban Threads database...');

    for (const [productIndex, item] of products.entries()) {
        // Create category

        const category = await prisma.category.upsert({
            where: {
                slug: item.categorySlug,
            },
            update: {},
            create: {
                name: item.category,
                slug: item.categorySlug,
            },
        });

        // Create product

        const product = await prisma.product.upsert({
            where: {
                productCode: item.code,
            },
            update: {},
            create: {
                productCode: item.code,
                name: item.name,
                slug: item.slug,
                description: item.description,
                material: item.material,
                basePrice: item.price,
                categoryId: category.id,
            },
        });

        // Create product variants

        for (const [colorIndex, color] of item.colors.entries()) {
            for (const [sizeIndex, size] of sizes.entries()) {
                // Simulate an unavailable product variation

                if (
                    item.code === 'UT-001' &&
                    color === 'White' &&
                    size === ClothingSize.XL
                ) {
                    continue;
                }

                const sku = `${item.code}-${colorCodes[color]}-${size}`;

                const quantity = getInitialStock(
                    productIndex,
                    colorIndex,
                    sizeIndex,
                );

                // Transaction protects inventory consistency

                await prisma.$transaction(async (tx) => {
                    const variant = await tx.productVariant.upsert({
                        where: {
                            sku,
                        },
                        update: {},
                        create: {
                            sku,
                            color,
                            size,
                            productId: product.id,
                        },
                    });

                    const existingInventory =
                        await tx.inventory.findUnique({
                            where: {
                                variantId: variant.id,
                            },
                        });

                    // Do not overwrite existing inventory

                    if (!existingInventory) {
                        const inventory = await tx.inventory.create({
                            data: {
                                variantId: variant.id,
                                quantity,
                                reservedStock: 0,
                                lowStockLevel: 5,
                            },
                        });

                        // Record initial stock movement

                        await tx.stockMovement.create({
                            data: {
                                inventoryId: inventory.id,
                                type: StockMovementType.STOCK_IN,
                                quantityDelta: quantity,
                                previousStock: 0,
                                newStock: quantity,
                                reason: 'Initial pilot stock',
                            },
                        });
                    }
                });
            }
        }

        console.log(`Created: ${item.name}`);
    }

    // ================================
    // DATABASE SUMMARY
    // ================================

    console.log('Database seeding completed.');

    console.table({
        categories: await prisma.category.count(),
        products: await prisma.product.count(),
        variants: await prisma.productVariant.count(),
        inventory: await prisma.inventory.count(),
        stockMovements: await prisma.stockMovement.count(),
    });
}

// ================================
// EXECUTE SEED
// ================================

main()
    .catch((error) => {
        console.error('Database seeding failed:', error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
