import { ApiProperty, PartialType, OmitType } from '@nestjs/swagger';
import { IsOptional, IsBoolean } from 'class-validator';
import { CreateUserWithPlayerDto } from './create-user-with-player.dto';

export class UpdateUserWithPlayerDto extends PartialType(
  OmitType(CreateUserWithPlayerDto, ['password'] as const),
) {
  @ApiProperty({
    description: 'User account status - false blocks login',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  // Note: All fields from CreateUserWithPlayerDto are now optional for updates
}
