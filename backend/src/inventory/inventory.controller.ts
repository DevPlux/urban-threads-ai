import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  ParseUUIDPipe,
} from '@nestjs/common';

import { InventoryService } from './inventory.service.js';

import { AdjustStockDto } from './dto/adjust-stock.dto.js';

@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  // ================================
  // GET ALL INVENTORY
  // ================================

  @Get()
  findAll() {
    return this.inventoryService.findAll();
  }

  // ================================
  // INVENTORY SUMMARY
  // ================================

  @Get('summary')
  getSummary() {
    return this.inventoryService.getSummary();
  }

  // ================================
  // LOW STOCK
  // ================================

  @Get('low-stock')
  findLowStock() {
    return this.inventoryService.findLowStock();
  }

  // ================================
  // OUT OF STOCK
  // ================================

  @Get('out-of-stock')
  findOutOfStock() {
    return this.inventoryService.findOutOfStock();
  }

  // ================================
  // INVENTORY BY SKU
  // ================================

  @Get('sku/:sku')
  findBySku(@Param('sku') sku: string) {
    return this.inventoryService.findBySku(sku);
  }

  // ================================
  // STOCK MOVEMENT HISTORY
  // ================================

  @Get(':id/movements')
  findStockMovements(@Param('id', ParseUUIDPipe) id: string) {
    return this.inventoryService.findStockMovements(id);
  }

  // ================================
  // ADJUST STOCK
  // ================================

  @Patch(':id/adjust')
  adjustStock(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AdjustStockDto,
  ) {
    return this.inventoryService.adjustStock(id, dto);
  }

  // ================================
  // INVENTORY BY ID
  // ================================

  @Get(':id')
  findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.inventoryService.findById(id);
  }
}
