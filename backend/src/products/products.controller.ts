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

import { UserRole } from '@prisma/client';

import { ProductsService } from './products.service.js';

import { CreateProductDto } from './dto/create-product.dto.js';

import { UpdateProductDto } from './dto/update-product.dto.js';

import { CreateVariantDto } from './dto/create-variant.dto.js';

import { Roles } from '../auth/decorators/roles.decorator.js';

@Controller('products')
@Roles(UserRole.OWNER, UserRole.STAFF)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // ================================
  // VIEW ACTIVE PRODUCTS
  // ================================

  @Get()
  findAll() {
    return this.productsService.findAll();
  }

  // ================================
  // MANAGEMENT CATALOGUE
  // ================================

  @Get('management')
  @Roles(UserRole.OWNER)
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
  // FIND PRODUCT VARIANT
  // ================================

  @Get('variants/:sku')
  findVariant(@Param('sku') sku: string) {
    return this.productsService.findVariantBySku(sku);
  }

  // ================================
  // FIND PRODUCT BY ID
  // ================================

  @Get(':id')
  findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.findById(id);
  }

  // ================================
  // CREATE PRODUCT
  // ================================

  @Post()
  @Roles(UserRole.OWNER)
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  // ================================
  // UPDATE PRODUCT
  // ================================

  @Patch(':id')
  @Roles(UserRole.OWNER)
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
  @Roles(UserRole.OWNER)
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
  @Roles(UserRole.OWNER)
  archive(@Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.archive(id);
  }
}
