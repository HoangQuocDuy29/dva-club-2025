import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
  ParseIntPipe,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { PlayerService } from './player.service';
import { UpdatePlayerDto } from './dto/update-player.dto';
import { PlayerResponseDto } from './dto/player-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRoles } from '../../enums/user-roles.enum';
import { Genders } from '../../enums/genders.enum';
import { Positions } from '../../enums/positions.enum';
import { SkillLevels } from '../../enums/skill-levels.enum';

@ApiTags('players')
@Controller('players')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class PlayerController {
  constructor(private readonly playerService: PlayerService) {}

  // ========== READ OPERATIONS ==========
  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRoles.ADMIN, UserRoles.COACH)
  @ApiOperation({ summary: 'Get all players with filters' })
  @ApiQuery({ name: 'gender', required: false, enum: Genders })
  @ApiQuery({ name: 'position', required: false, enum: Positions })
  @ApiQuery({ name: 'skill_level', required: false, enum: SkillLevels })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiResponse({
    status: 200,
    description: 'Players retrieved successfully',
    type: [PlayerResponseDto],
  })
  async findAll(
    @Query('gender') gender?: Genders,
    @Query('position') position?: Positions,
    @Query('skill_level') skillLevel?: SkillLevels,
    @Query('search') search?: string,
  ) {
    if (search) {
      return await this.playerService.searchPlayers(search);
    }

    if (gender) {
      return await this.playerService.findByGender(gender);
    }

    if (position) {
      return await this.playerService.findByPosition(position);
    }

    if (skillLevel) {
      return await this.playerService.findBySkillLevel(skillLevel);
    }

    return await this.playerService.findAll();
  }

  @Get('male-team')
  @ApiOperation({ summary: 'Get male team players' })
  @ApiResponse({
    status: 200,
    description: 'Male team retrieved',
    type: [PlayerResponseDto],
  })
  async getMaleTeam() {
    return await this.playerService.getMaleTeam();
  }

  @Get('female-team')
  @ApiOperation({ summary: 'Get female team players' })
  @ApiResponse({
    status: 200,
    description: 'Female team retrieved',
    type: [PlayerResponseDto],
  })
  async getFemaleTeam() {
    return await this.playerService.getFemaleTeam();
  }

  @Get('stats')
  @UseGuards(RolesGuard)
  @Roles(UserRoles.ADMIN, UserRoles.COACH)
  @ApiOperation({ summary: 'Get player statistics' })
  @ApiResponse({
    status: 200,
    description: 'Player statistics',
    schema: {
      example: {
        total_players: 25,
        male_players: 15,
        female_players: 10,
        pro_players: 8,
        middle_players: 17,
        active_players: 23,
        inactive_players: 2,
      },
    },
  })
  async getStats() {
    return await this.playerService.getPlayerStats();
  }

  @Get('stats/positions')
  @UseGuards(RolesGuard)
  @Roles(UserRoles.ADMIN, UserRoles.COACH)
  @ApiOperation({ summary: 'Get position distribution statistics' })
  async getPositionStats() {
    return await this.playerService.getPositionStats();
  }

  @Get('stats/age')
  @UseGuards(RolesGuard)
  @Roles(UserRoles.ADMIN, UserRoles.COACH)
  @ApiOperation({ summary: 'Get age statistics' })
  async getAgeStats() {
    return await this.playerService.getAgeStats();
  }

  @Get('jersey/used')
  @UseGuards(RolesGuard)
  @Roles(UserRoles.ADMIN, UserRoles.COACH)
  @ApiOperation({ summary: 'Get used jersey numbers' })
  async getUsedJerseyNumbers() {
    return await this.playerService.getUsedJerseyNumbers();
  }

  @Get('jersey/available')
  @UseGuards(RolesGuard)
  @Roles(UserRoles.ADMIN, UserRoles.COACH)
  @ApiOperation({ summary: 'Get available jersey numbers' })
  async getAvailableJerseyNumbers() {
    return await this.playerService.getAvailableJerseyNumbers();
  }

  @Get('without-team')
  @UseGuards(RolesGuard)
  @Roles(UserRoles.ADMIN, UserRoles.COACH)
  @ApiOperation({ summary: 'Get players without team assignment' })
  async getPlayersWithoutTeam() {
    return await this.playerService.getPlayersWithoutTeam();
  }

  @Get('my-profile')
  @ApiOperation({ summary: 'Get current player profile' })
  @ApiResponse({
    status: 200,
    description: 'Player profile',
    type: PlayerResponseDto,
  })
  async getMyProfile(@Req() req) {
    const player = await this.playerService.findByUserId(req.user.userId);
    if (!player) {
      throw new NotFoundException('Player profile not found');
    }
    return player;
  }

  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRoles.ADMIN, UserRoles.COACH)
  @ApiOperation({ summary: 'Get player by ID' })
  @ApiParam({ name: 'id', description: 'Player ID', type: 'number' })
  @ApiResponse({
    status: 200,
    description: 'Player found',
    type: PlayerResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Player not found' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.playerService.findOne(id);
  }

  // ========== UPDATE OPERATIONS ==========
  @Patch(':id')
  @ApiOperation({
    summary: 'Update player information',
    description:
      'Players can only update their own profile. Admins can update any player.',
  })
  @ApiParam({ name: 'id', description: 'Player ID', type: 'number' })
  @ApiResponse({
    status: 200,
    description: 'Player updated successfully',
    type: PlayerResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Players can only update own profile',
  })
  @ApiResponse({ status: 409, description: 'Jersey number conflict' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePlayerDto: UpdatePlayerDto,
    @Req() req,
  ) {
    // Business rule: Players can only update their own profile
    if (req.user.role === UserRoles.PLAYER) {
      const player = await this.playerService.findByUserId(req.user.userId);
      if (!player || player.id !== id) {
        throw new ForbiddenException(
          'Players can only update their own profile',
        );
      }
    }

    return await this.playerService.update(id, updatePlayerDto);
  }

  @Patch('my-profile/update')
  @ApiOperation({ summary: 'Update current player profile' })
  @ApiResponse({
    status: 200,
    description: 'Profile updated successfully',
    type: PlayerResponseDto,
  })
  async updateMyProfile(@Body() updatePlayerDto: UpdatePlayerDto, @Req() req) {
    const player = await this.playerService.findByUserId(req.user.userId);
    if (!player) {
      throw new NotFoundException('Player profile not found');
    }

    return await this.playerService.update(player.id, updatePlayerDto);
  }
}
