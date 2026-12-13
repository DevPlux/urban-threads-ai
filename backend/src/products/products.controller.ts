import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Query,
  Body,
  ParseUUIDPipe,
} from '@nestjs/common';

import { ProductsService } from './products.service.js';

import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { CreateVariantDto } from './dto/create-variant.dto.js';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // ================================
  // GET ACTIVE PRODUCTS
  // ================================

  @Get()
  findAll() {
    return this.productsService.findAll();
  }

  // ================================
  // MANAGEMENT PRODUCT LIST
  // ================================

  @Get('management')
  findAllForManagement() {
    return this.productsService.findAllForManagement();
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
  findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.findById(id);
  }

  // ================================
  // CREATE PRODUCT
  // ================================

  @Post()
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  // ================================
  // UPDATE PRODUCT
  // ================================

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.productsService.update(id, dto);
  }

  // ================================
  // CREATE PRODUCT VARIANT
  // ================================

  @Post(':id/variants')
  createVariant(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateVariantDto,
  ) {
    return this.productsService.createVariant(id, dto);
  }

  // ================================
  // ARCHIVE PRODUCT
  // ================================

  @Patch(':id/archive')
  archive(@Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.archive(id);
  }
}
