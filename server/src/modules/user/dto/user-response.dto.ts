import { ApiProperty } from '@nestjs/swagger';
import { UserRoles } from '../../../enums/user-roles.enum';

export class UserResponseDto {
  @ApiProperty({ description: 'User ID', example: 1 })
  id: number;

  @ApiProperty({ description: 'Username', example: 'Nguyễn Văn A' })
  username: string;

  @ApiProperty({ description: 'Email address', example: 'player1@dvaclub.com' })
  email: string;

  @ApiProperty({ description: 'User role', enum: UserRoles })
  role: UserRoles;

  @ApiProperty({ description: 'Account status', example: true })
  is_active: boolean;

  @ApiProperty({
    description: 'Last login time',
    example: '2024-01-15T10:30:00Z',
  })
  last_login: Date;

  @ApiProperty({ description: 'Created at', example: '2024-01-01T00:00:00Z' })
  created_at: Date;

  @ApiProperty({ description: 'Updated at', example: '2024-01-15T10:30:00Z' })
  updated_at: Date;
}
