import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsNumber,
  IsInt,
  IsOptional,
  Min,
  Max,
  MaxLength,
  Matches,
} from 'class-validator';

import { Transform } from 'class-transformer';

import { ClothingSize } from '@prisma/client';

export class CreateVariantDto {
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim().replace(/\s+/g, ' ').toLowerCase()
      : value,
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  @Matches(/^[a-z]+(?:[ -][a-z]+)*$/)
  color!: string;

  @IsEnum(ClothingSize)
  size!: ClothingSize;

  @IsOptional()
  @IsNumber({
    maxDecimalPlaces: 2,
    allowNaN: false,
    allowInfinity: false,
  })
  @Min(0)
  @Max(9999999999.99)
  price?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1000000)
  initialStock?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1000000)
  lowStockLevel?: number;
}
