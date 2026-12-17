import { IsBoolean, IsDefined } from 'class-validator';

export class UpdateVariantStatusDto {
  // ================================
  // VARIANT ACTIVITY STATUS
  // ================================

  @IsDefined()
  @IsBoolean()
  isActive!: boolean;
}
