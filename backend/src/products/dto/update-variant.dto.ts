import { IsNumber, IsInt, Max, Min, ValidateIf } from 'class-validator';

export class UpdateVariantDto {
  // ================================
  // CUSTOM SELLING PRICE
  // ================================

  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsNumber({
    maxDecimalPlaces: 2,
    allowNaN: false,
    allowInfinity: false,
  })
  @Min(0)
  @Max(9999999999.99)
  price?: number | null;

  // ================================
  // LOW STOCK THRESHOLD
  // ================================

  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(0)
  @Max(1000000)
  lowStockLevel?: number;
}
