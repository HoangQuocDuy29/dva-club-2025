import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsInt,
  IsDateString,
  IsEnum,
  IsUrl,
  Min,
  Max,
} from 'class-validator';
import { Genders } from '../../../enums/genders.enum';
import { Positions } from '../../../enums/positions.enum';
import { SkillLevels } from '../../../enums/skill-levels.enum';

export class UpdatePlayerDto {
  @ApiProperty({
    description: 'Player first name',
    example: 'Nguyễn',
    required: false,
  })
  @IsOptional()
  @IsString()
  first_name?: string;

  @ApiProperty({
    description: 'Player last name',
    example: 'Văn A',
    required: false,
  })
  @IsOptional()
  @IsString()
  last_name?: string;

  @ApiProperty({
    description: 'Player gender',
    enum: Genders,
    required: false,
  })
  @IsOptional()
  @IsEnum(Genders)
  gender?: Genders;

  @ApiProperty({
    description: 'Player date of birth',
    example: '2000-01-15',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  date_of_birth?: string;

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
    description: 'Player hometown',
    example: 'Hà Nội',
    required: false,
  })
  @IsOptional()
  @IsString()
  hometown?: string;

  @ApiProperty({
    description: 'Player phone number',
    example: '0987654321',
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

  @ApiProperty({
    description: 'Player position',
    enum: Positions,
    required: false,
  })
  @IsOptional()
  @IsEnum(Positions)
  position?: Positions;

  @ApiProperty({
    description: 'Player jersey number',
    example: 10,
    minimum: 1,
    maximum: 99,
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(99)
  jersey_number?: number;

  @ApiProperty({
    description: 'Player skill level',
    enum: SkillLevels,
    required: false,
  })
  @IsOptional()
  @IsEnum(SkillLevels)
  skill_level?: SkillLevels;

  @ApiProperty({
    description: 'Player avatar URL',
    example: 'https://res.cloudinary.com/dva-club/image/upload/...',
    required: false,
  })
  @IsOptional()
  @IsUrl()
  avatar_url?: string;

  @ApiProperty({
    description: 'Date player joined the club',
    example: '2024-01-01',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  join_date?: string;
}
