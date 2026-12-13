import { IsEnum } from 'class-validator';

import { UserStatus } from '@prisma/client';

export class UpdateStaffStatusDto {
  @IsEnum(UserStatus)
  status!: UserStatus;
}
