import { ApiProperty } from '@nestjs/swagger';
import { Genders } from '../../../enums/genders.enum';
import { Positions } from '../../../enums/positions.enum';
import { SkillLevels } from '../../../enums/skill-levels.enum';

export class PlayerResponseDto {
  @ApiProperty({ description: 'Player ID', example: 1 })
  id: number;

  @ApiProperty({ description: 'User ID', example: 1 })
  user_id: number;

  @ApiProperty({ description: 'First name', example: 'Nguyễn' })
  first_name: string;

  @ApiProperty({ description: 'Last name', example: 'Văn A' })
  last_name: string;

  @ApiProperty({ description: 'Gender', enum: Genders })
  gender: Genders;

  @ApiProperty({ description: 'Date of birth', example: '2000-01-15' })
  date_of_birth: Date;

  @ApiProperty({ description: 'Height in cm', example: 175 })
  height: number;

  @ApiProperty({ description: 'Hometown', example: 'Hà Nội' })
  hometown: string;

  @ApiProperty({ description: 'Phone number', example: '0987654321' })
  phone: string;

  @ApiProperty({
    description: 'Facebook link',
    example: 'https://facebook.com/...',
  })
  facebook_link: string;

  @ApiProperty({ description: 'Position', enum: Positions })
  position: Positions;

  @ApiProperty({ description: 'Jersey number', example: 10 })
  jersey_number: number;

  @ApiProperty({ description: 'Skill level', enum: SkillLevels })
  skill_level: SkillLevels;

  @ApiProperty({
    description: 'Avatar URL',
    example: 'https://res.cloudinary.com/...',
  })
  avatar_url: string;

  @ApiProperty({ description: 'Join date', example: '2024-01-01' })
  join_date: Date;

  @ApiProperty({ description: 'Created at', example: '2024-01-01T00:00:00Z' })
  created_at: Date;

  @ApiProperty({ description: 'Updated at', example: '2024-01-15T10:00:00Z' })
  updated_at: Date;
}
