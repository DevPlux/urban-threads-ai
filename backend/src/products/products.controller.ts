import {
    Controller,
    Get,
    Param,
    Query,
} from '@nestjs/common';

import { ProductsService } from './products.service.js';

@Controller('products')
export class ProductsController {
    constructor(
        private readonly productsService: ProductsService,
    ) {}

    // ================================
    // GET ALL PRODUCTS
    // ================================

    @Get()
    findAll() {
        return this.productsService.findAll();
    }

    // ================================
    // SEARCH PRODUCTS
    // ================================

    @Get('search')
    search(@Query('q') query?: string) {
        return this.productsService.search(query ?? '');
    }

    // ================================
    // GET VARIANT BY SKU
    // ================================

    @Get('variants/:sku')
    findVariant(@Param('sku') sku: string) {
        return this.productsService.findVariantBySku(sku);
    }

    // ================================
    // GET PRODUCT BY ID
    // ================================

    @Get(':id')
    findById(@Param('id') id: string) {
        return this.productsService.findById(id);
    }
}
