import { IsString, MinLength, MaxLength } from 'class-validator';

export class ResetStaffPasswordDto {
  @IsString()
  @MinLength(12)
  @MaxLength(72)
  newPassword!: string;
}
