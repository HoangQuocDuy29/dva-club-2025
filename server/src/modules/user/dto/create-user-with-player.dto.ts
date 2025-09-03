import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  MinLength,
  IsBoolean,
  IsOptional,
  IsDateString,
  IsInt,
  Min,
  Max,
  IsUrl,
} from 'class-validator';
import { UserRoles } from '../../../enums/user-roles.enum';
import { Genders } from '../../../enums/genders.enum';
import { Positions } from '../../../enums/positions.enum';
import { SkillLevels } from '../../../enums/skill-levels.enum';
import { Transform } from 'class-transformer';

export class CreateUserWithPlayerDto {
  // ========== USER ACCOUNT INFO ==========
  @ApiProperty({
    description: 'User email address (for login)',
    example: 'player1@dvaclub.com',
    format: 'email',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'User password',
    example: 'password123',
    minLength: 6,
  })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({
    description: 'User role in the system',
    enum: UserRoles,
    example: UserRoles.PLAYER,
  })
  @IsEnum(UserRoles)
  role: UserRoles;

  @ApiProperty({
    description: 'User account status',
    example: true,
    default: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean = true;

  // ========== PLAYER PERSONAL INFO ==========
  @ApiProperty({
    description: 'Player first name',
    example: 'Nguyễn',
    maxLength: 50,
  })
  @IsNotEmpty()
  @IsString()
  first_name: string;

  @ApiProperty({
    description: 'Player last name',
    example: 'Văn A',
    maxLength: 50,
  })
  @IsNotEmpty()
  @IsString()
  last_name: string;

  @ApiProperty({
    description: 'Player gender',
    enum: Genders,
    example: Genders.MALE,
  })
  @IsEnum(Genders)
  gender: Genders;

  @ApiProperty({
    description: 'Player date of birth',
    example: '2000-01-15',
    format: 'date',
  })
  @IsDateString()
  date_of_birth: string;

  @ApiProperty({
    description: 'Player hometown',
    example: 'Hà Nội',
    maxLength: 100,
    required: false,
  })
  @IsOptional()
  @IsString()
  hometown?: string;

  @ApiProperty({
    description: 'Player phone number',
    example: '0987654321',
    maxLength: 20,
    required: false,
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({
    description: 'Player Facebook profile link',
    example: 'https://facebook.com/nguyenvana',
    required: false,
  })
  @IsOptional()
  @IsUrl()
  facebook_link?: string;

  // ========== PLAYER SPORTS INFO ==========
  @ApiProperty({
    description: 'Player height in centimeters',
    example: 175,
    minimum: 140,
    maximum: 220,
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Min(140)
  @Max(220)
  height?: number;

  @ApiProperty({
    description: 'Player position',
    enum: Positions,
    example: Positions.OUTSIDE_HITTER,
  })
  @IsEnum(Positions)
  position: Positions;

  @ApiProperty({
    description: 'Player jersey number',
    example: 10,
    minimum: 1,
    maximum: 99,
  })
  @IsInt()
  @Min(1)
  @Max(99)
  jersey_number: number;

  @ApiProperty({
    description: 'Player skill level',
    enum: SkillLevels,
    example: SkillLevels.MIDDLE,
  })
  @IsEnum(SkillLevels)
  skill_level: SkillLevels;

  @ApiProperty({
    description: 'Date player joined the club',
    example: '2024-01-01',
    format: 'date',
  })
  @IsDateString()
  join_date: string;

  @ApiProperty({
    description: 'Player avatar URL from Cloudinary',
    example: 'https://res.cloudinary.com/...',
    required: false,
  })
  @IsOptional()
  @IsUrl()
  avatar_url?: string;
}
