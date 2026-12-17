import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  ParseUUIDPipe,
  Header,
} from '@nestjs/common';

import { UserRole } from '@prisma/client';

import { InventoryService } from './inventory.service.js';

import { AdjustStockDto } from './dto/adjust-stock.dto.js';

import { Roles } from '../auth/decorators/roles.decorator.js';

@Controller('inventory')
@Roles(UserRole.OWNER, UserRole.STAFF)
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  // ================================
  // GET INVENTORY RECORDS
  // ================================

  @Get()
  @Header('Cache-Control', 'no-store')
  findAll() {
    return this.inventoryService.findAll();
  }

  // ================================
  // INVENTORY SUMMARY
  // ================================

  @Get('summary')
  @Header('Cache-Control', 'no-store')
  getSummary() {
    return this.inventoryService.getSummary();
  }

  // ================================
  // LOW STOCK
  // ================================

  @Get('low-stock')
  @Header('Cache-Control', 'no-store')
  findLowStock() {
    return this.inventoryService.findLowStock();
  }

  // ================================
  // OUT OF STOCK
  // ================================

  @Get('out-of-stock')
  @Header('Cache-Control', 'no-store')
  findOutOfStock() {
    return this.inventoryService.findOutOfStock();
  }

  // ================================
  // INVENTORY BY SKU
  // ================================

  @Get('sku/:sku')
  @Header('Cache-Control', 'no-store')
  findBySku(@Param('sku') sku: string) {
    return this.inventoryService.findBySku(sku);
  }

  // ================================
  // STOCK MOVEMENT HISTORY
  // ================================

  @Get(':id/movements')
  @Header('Cache-Control', 'no-store')
  findStockMovements(@Param('id', ParseUUIDPipe) id: string) {
    return this.inventoryService.findStockMovements(id);
  }

  // ================================
  // OWNER-ONLY STOCK ADJUSTMENT
  // ================================

  @Patch(':id/adjust')
  @Roles(UserRole.OWNER)
  @Header('Cache-Control', 'no-store')
  adjustStock(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AdjustStockDto,
  ) {
    return this.inventoryService.adjustStock(id, dto);
  }

  // ================================
  // INVENTORY DETAILS
  // ================================

  @Get(':id')
  @Header('Cache-Control', 'no-store')
  findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.inventoryService.findById(id);
  }
}
