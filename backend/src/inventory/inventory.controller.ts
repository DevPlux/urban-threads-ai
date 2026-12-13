import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  ParseUUIDPipe,
} from '@nestjs/common';

import { UserRole } from '@prisma/client';

import { InventoryService } from './inventory.service.js';

import { AdjustStockDto } from './dto/adjust-stock.dto.js';

import { Roles } from '../auth/decorators/roles.decorator.js';

@Controller('inventory')
@Roles(UserRole.OWNER, UserRole.STAFF)
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  findAll() {
    return this.inventoryService.findAll();
  }

  @Get('summary')
  getSummary() {
    return this.inventoryService.getSummary();
  }

  @Get('low-stock')
  findLowStock() {
    return this.inventoryService.findLowStock();
  }

  @Get('out-of-stock')
  findOutOfStock() {
    return this.inventoryService.findOutOfStock();
  }

  @Get('sku/:sku')
  findBySku(@Param('sku') sku: string) {
    return this.inventoryService.findBySku(sku);
  }

  @Get(':id/movements')
  findStockMovements(@Param('id', ParseUUIDPipe) id: string) {
    return this.inventoryService.findStockMovements(id);
  }

  @Patch(':id/adjust')
  adjustStock(
    @Param('id', ParseUUIDPipe) id: string,

    @Body() dto: AdjustStockDto,
  ) {
    return this.inventoryService.adjustStock(id, dto);
  }

  @Get(':id')
  findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.inventoryService.findById(id);
  }
}
