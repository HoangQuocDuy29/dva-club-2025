import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Req,
  ParseIntPipe,
  ForbiddenException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { UserService } from './user.service'; // ✅ Fix path
import { CreateUserWithPlayerDto } from './dto/create-user-with-player.dto';
import { UpdateUserWithPlayerDto } from './dto/update-user-with-player.dto';
import { BulkActionDto } from './dto/bulk-action.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRoles } from '../../enums/user-roles.enum';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class UserController {
  constructor(private readonly userService: UserService) {}

  // CREATE
  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRoles.ADMIN)
  @ApiOperation({ summary: 'Create user with player profile (Admin only)' })
  async create(@Body() createDto: CreateUserWithPlayerDto, @Req() req) {
    return await this.userService.createUserWithPlayer(
      createDto,
      req.user.role,
    );
  }

  // READ
  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRoles.ADMIN, UserRoles.COACH)
  @ApiOperation({ summary: 'Get all users with player info' })
  @ApiQuery({ name: 'role', required: false, enum: UserRoles })
  @ApiQuery({ name: 'search', required: false, type: String })
  async findAll(
    @Query('role') role?: UserRoles,
    @Query('search') search?: string,
  ) {
    if (search) {
      return await this.userService.searchUsers(search);
    }

    if (role) {
      return await this.userService.findByRole(role);
    }

    // ✅ Fix: Method đã tồn tại
    return await this.userService.findAllWithPlayers();
  }

  @Get('profile')
  @ApiOperation({ summary: 'Get current user profile with player info' })
  async getProfile(@Req() req) {
    return await this.userService.findOneWithPlayer(req.user.userId);
  }

  @Get('stats')
  @UseGuards(RolesGuard)
  @Roles(UserRoles.ADMIN)
  @ApiOperation({ summary: 'Get user statistics' })
  async getStats() {
    return await this.userService.getUserStats();
  }

  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRoles.ADMIN, UserRoles.COACH)
  @ApiOperation({ summary: 'Get user by ID with player info' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.userService.findOneWithPlayer(id);
  }

  // UPDATE
  @Patch(':id')
  @ApiOperation({ summary: 'Update user and player info' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateUserWithPlayerDto,
    @Req() req,
  ) {
    if (req.user.role === UserRoles.PLAYER && req.user.userId !== id) {
      throw new ForbiddenException('Players can only update their own profile');
    }

    return await this.userService.updateUserWithPlayer(
      id,
      updateDto,
      req.user.role,
    );
  }

  @Patch(':id/deactivate')
  @UseGuards(RolesGuard)
  @Roles(UserRoles.ADMIN)
  @ApiOperation({ summary: 'Deactivate user account - blocks login' })
  async deactivate(@Param('id', ParseIntPipe) id: number) {
    return await this.userService.deactivate(id);
  }

  @Patch(':id/activate')
  @UseGuards(RolesGuard)
  @Roles(UserRoles.ADMIN)
  @ApiOperation({ summary: 'Activate user account - enables login' })
  async activate(@Param('id', ParseIntPipe) id: number) {
    return await this.userService.activate(id);
  }

  // BULK OPERATIONS
  @Patch('bulk/deactivate')
  @UseGuards(RolesGuard)
  @Roles(UserRoles.ADMIN)
  @ApiOperation({ summary: 'Bulk deactivate users (Admin only)' })
  async bulkDeactivate(@Body() bulkActionDto: BulkActionDto) {
    return await this.userService.bulkDeactivate(bulkActionDto.user_ids);
  }

  @Patch('bulk/activate')
  @UseGuards(RolesGuard)
  @Roles(UserRoles.ADMIN)
  @ApiOperation({ summary: 'Bulk activate users (Admin only)' })
  async bulkActivate(@Body() bulkActionDto: BulkActionDto) {
    return await this.userService.bulkActivate(bulkActionDto.user_ids);
  }

  // DELETE
  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRoles.ADMIN)
  @ApiOperation({ summary: 'Soft delete user (deactivate)' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return await this.userService.remove(id);
  }

  @Delete(':id/hard')
  @UseGuards(RolesGuard)
  @Roles(UserRoles.ADMIN)
  @ApiOperation({ summary: '⚠️ DANGEROUS: Hard delete user permanently' })
  async hardDelete(@Param('id', ParseIntPipe) id: number) {
    // ✅ Fix: Method đã tồn tại
    return await this.userService.hardDelete(id);
  }
}
