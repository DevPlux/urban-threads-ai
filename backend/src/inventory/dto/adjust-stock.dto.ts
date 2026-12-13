import {
    IsEnum,
    IsInt,
    IsString,
    IsNotEmpty,
    IsOptional,
    Min,
    Max,
    MaxLength,
} from 'class-validator';

import { Transform } from 'class-transformer';

// ================================
// ALLOWED STOCK OPERATIONS
// ================================

export enum StockAdjustmentOperation {
    STOCK_IN = 'STOCK_IN',
    STOCK_OUT = 'STOCK_OUT',
    ADJUSTMENT = 'ADJUSTMENT',
}

// ================================
// STOCK ADJUSTMENT DTO
// ================================

export class AdjustStockDto {
    @IsEnum(StockAdjustmentOperation)
    operation!: StockAdjustmentOperation;

    @IsInt()
    @Min(0)
    @Max(1000000)
    quantity!: number;

    @Transform(({ value }) =>
        typeof value === 'string'
            ? value.trim()
            : value,
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(500)
    reason!: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    reference?: string;
}
