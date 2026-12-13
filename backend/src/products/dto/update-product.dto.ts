import { PartialType, OmitType } from '@nestjs/mapped-types';

import { IsEnum, ValidateIf } from 'class-validator';

import { ProductStatus } from '@prisma/client';

import { CreateProductDto } from './create-product.dto.js';

export class UpdateProductDto extends PartialType(
  OmitType(CreateProductDto, ['productCode'] as const),
  { skipNullProperties: false },
) {
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(ProductStatus)
  status?: ProductStatus;
}
