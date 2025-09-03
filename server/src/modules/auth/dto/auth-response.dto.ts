import { ApiProperty } from '@nestjs/swagger';
import { UserRoles } from '../../../enums/user-roles.enum';

export class UserInfoDto {
  @ApiProperty({ description: 'User ID', example: 1 })
  id: number;

  @ApiProperty({ description: 'User email', example: 'admin@dvaclub.com' })
  email: string;

  @ApiProperty({ description: 'Username', example: 'Admin DVA' })
  username: string;

  @ApiProperty({
    description: 'User role',
    enum: UserRoles,
    example: UserRoles.ADMIN,
  })
  role: UserRoles;
}

export class AuthResponseDto {
  @ApiProperty({
    description: 'JWT access token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  access_token: string;

  @ApiProperty({
    description: 'JWT refresh token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  refresh_token: string;

  @ApiProperty({ description: 'User information' })
  user: UserInfoDto;
}
