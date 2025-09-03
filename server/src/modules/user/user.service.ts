import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { User } from '../../entities/user.entity';
import { Player } from '../../entities/player.entity';
import { UserRoles } from '../../enums/user-roles.enum';
import { CreateUserWithPlayerDto } from './dto/create-user-with-player.dto';
import { UpdateUserWithPlayerDto } from './dto/update-user-with-player.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Player)
    private playerRepository: Repository<Player>,
    private dataSource: DataSource,
  ) {}

  // ========== CREATE ==========
  async createUserWithPlayer(
    createDto: CreateUserWithPlayerDto,
    currentUserRole?: string,
  ): Promise<{ user: User; player: Player }> {
    // Business rule validation
    if (
      createDto.role === UserRoles.ADMIN &&
      currentUserRole !== UserRoles.ADMIN
    ) {
      throw new ForbiddenException('Only admin can create admin users');
    }

    // ✅ CHỈ CHECK EMAIL UNIQUE - BỎ JERSEY NUMBER CHECK
    const existingUser = await this.userRepository.findOne({
      where: { email: createDto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    return await this.dataSource.transaction(async (manager) => {
      // Create User
      const hashedPassword = await bcrypt.hash(createDto.password, 12);
      const username = `${createDto.first_name} ${createDto.last_name}`;

      const user = manager.create(User, {
        username,
        email: createDto.email,
        password_hash: hashedPassword,
        role: createDto.role,
        is_active: createDto.is_active ?? true,
      });

      const savedUser = await manager.save(User, user);

      // Create Player
      const player = manager.create(Player, {
        user_id: savedUser.id,
        first_name: createDto.first_name,
        last_name: createDto.last_name,
        gender: createDto.gender,
        date_of_birth: new Date(createDto.date_of_birth),
        height: createDto.height,
        hometown: createDto.hometown,
        phone: createDto.phone,
        facebook_link: createDto.facebook_link,
        position: createDto.position,
        jersey_number: createDto.jersey_number,
        skill_level: createDto.skill_level,
        avatar_url: createDto.avatar_url,
        join_date: new Date(createDto.join_date),
      });

      const savedPlayer = await manager.save(Player, player);

      console.log(
        `✅ Created: ${savedUser.email} (#${savedPlayer.jersey_number})`,
      );
      return { user: savedUser, player: savedPlayer };
    });
  }

  // ========== READ ==========
  async findOne(id: number): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      select: [
        'id',
        'username',
        'email',
        'role',
        'is_active',
        'created_at',
        'updated_at',
        'last_login',
      ],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async findOneWithPlayer(id: number): Promise<User & { player: Player }> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['player'],
      select: [
        'id',
        'username',
        'email',
        'role',
        'is_active',
        'created_at',
        'updated_at',
        'last_login',
      ],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user as User & { player: Player };
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { email },
    });
  }

  async findAll(): Promise<User[]> {
    return await this.userRepository.find({
      relations: ['player'],
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        is_active: true,
        created_at: true,
        last_login: true,
        player: {
          id: true,
          first_name: true,
          last_name: true,
          gender: true,
          position: true,
          jersey_number: true,
          skill_level: true,
          avatar_url: true,
        },
      },
    });
  }

  async findByRole(role: UserRoles): Promise<User[]> {
    return await this.userRepository.find({
      where: { role },
      relations: ['player'],
    });
  }

  async searchUsers(searchTerm: string): Promise<User[]> {
    return await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.player', 'player')
      .where('user.username ILIKE :term', { term: `%${searchTerm}%` })
      .orWhere('user.email ILIKE :term', { term: `%${searchTerm}%` })
      .orWhere('player.first_name ILIKE :term', { term: `%${searchTerm}%` })
      .orWhere('player.last_name ILIKE :term', { term: `%${searchTerm}%` })
      .getMany();
  }

  // ========== UPDATE ==========
  async update(
    id: number,
    updateDto: Partial<User>,
    currentUserRole: string,
  ): Promise<User> {
    const user = await this.findOne(id); // ✅ Fixed: findOne throws if not found

    // Business rule: Only admin can change role
    if (updateDto.role && currentUserRole !== UserRoles.ADMIN) {
      throw new ForbiddenException('Only admin can change user roles');
    }

    Object.assign(user, updateDto);

    // Logging
    if (updateDto.is_active === false) {
      console.log(`🚫 User ID ${id} deactivated - login blocked`);
    } else if (updateDto.is_active === true) {
      console.log(`✅ User ID ${id} activated - login enabled`);
    }

    return await this.userRepository.save(user); // ✅ Fixed: save returns User
  }

  async updateUserWithPlayer(
    id: number,
    updateDto: UpdateUserWithPlayerDto,
    currentUserRole: string,
  ): Promise<{ user: User; player: Player }> {
    const userWithPlayer = await this.findOneWithPlayer(id);

    // Business rules
    if (updateDto.role && currentUserRole !== UserRoles.ADMIN) {
      throw new ForbiddenException('Only admin can change user roles');
    }

    if (
      updateDto.jersey_number &&
      updateDto.jersey_number !== userWithPlayer.player.jersey_number
    ) {
      const existingJersey = await this.playerRepository.findOne({
        where: { jersey_number: updateDto.jersey_number },
      });
      if (existingJersey) {
        throw new ConflictException('Jersey number already exists');
      }
    }

    return await this.dataSource.transaction(async (manager) => {
      // Update User
      const userUpdates: Partial<User> = {};
      if (updateDto.email) userUpdates.email = updateDto.email;
      if (updateDto.role !== undefined) userUpdates.role = updateDto.role;
      if (updateDto.is_active !== undefined)
        userUpdates.is_active = updateDto.is_active;

      if (updateDto.first_name || updateDto.last_name) {
        const firstName =
          updateDto.first_name || userWithPlayer.player.first_name;
        const lastName = updateDto.last_name || userWithPlayer.player.last_name;
        userUpdates.username = `${firstName} ${lastName}`;
      }

      if (Object.keys(userUpdates).length > 0) {
        await manager.update(User, id, userUpdates);
      }

      // Update Player
      const playerUpdates: Partial<Player> = {};
      if (updateDto.first_name) playerUpdates.first_name = updateDto.first_name;
      if (updateDto.last_name) playerUpdates.last_name = updateDto.last_name;
      if (updateDto.gender) playerUpdates.gender = updateDto.gender;
      if (updateDto.date_of_birth)
        playerUpdates.date_of_birth = new Date(updateDto.date_of_birth);
      if (updateDto.height !== undefined)
        playerUpdates.height = updateDto.height;
      if (updateDto.hometown !== undefined)
        playerUpdates.hometown = updateDto.hometown;
      if (updateDto.phone !== undefined) playerUpdates.phone = updateDto.phone;
      if (updateDto.facebook_link !== undefined)
        playerUpdates.facebook_link = updateDto.facebook_link;
      if (updateDto.position) playerUpdates.position = updateDto.position;
      if (updateDto.jersey_number)
        playerUpdates.jersey_number = updateDto.jersey_number;
      if (updateDto.skill_level)
        playerUpdates.skill_level = updateDto.skill_level;
      if (updateDto.avatar_url !== undefined)
        playerUpdates.avatar_url = updateDto.avatar_url;
      if (updateDto.join_date)
        playerUpdates.join_date = new Date(updateDto.join_date);

      if (Object.keys(playerUpdates).length > 0) {
        await manager.update(Player, userWithPlayer.player.id, playerUpdates);
      }

      console.log(
        `📝 Updated user & player: ${userUpdates.username || userWithPlayer.username}`,
      );

      // ✅ Fix: Return explicit structure
      const freshData = await this.findOneWithPlayer(id);

      return {
        user: {
          id: freshData.id,
          username: freshData.username,
          email: freshData.email,
          password_hash: freshData.password_hash,
          role: freshData.role,
          is_active: freshData.is_active,
          last_login: freshData.last_login,
          created_at: freshData.created_at,
          updated_at: freshData.updated_at,
        } as User,
        player: freshData.player,
      };
    });
  }

  // ========== DELETE (Activation Management) ==========
  async deactivate(id: number): Promise<User> {
    return await this.update(id, { is_active: false }, UserRoles.ADMIN);
  }

  async activate(id: number): Promise<User> {
    return await this.update(id, { is_active: true }, UserRoles.ADMIN);
  }

  async remove(id: number): Promise<{ message: string; user: User }> {
    const user = await this.deactivate(id);
    return {
      message: 'User deactivated (soft delete)',
      user,
    };
  }

  // ========== BULK OPERATIONS ==========
  async bulkDeactivate(userIds: number[]): Promise<{ affected: number }> {
    const result = await this.userRepository
      .createQueryBuilder()
      .update(User)
      .set({ is_active: false })
      .where('id IN (:...ids)', { ids: userIds })
      .execute();

    // ✅ Fix: Handle undefined affected
    const affected = result.affected ?? 0;
    console.log(`🚫 Bulk deactivated ${affected} users`);
    return { affected };
  }

  async bulkActivate(userIds: number[]): Promise<{ affected: number }> {
    const result = await this.userRepository
      .createQueryBuilder()
      .update(User)
      .set({ is_active: true })
      .where('id IN (:...ids)', { ids: userIds })
      .execute();

    // ✅ Fix: Handle undefined affected
    const affected = result.affected ?? 0;
    console.log(`✅ Bulk activated ${affected} users`);
    return { affected };
  }

  // ========== STATISTICS ==========
  async getUserStats(): Promise<any> {
    return await this.userRepository
      .createQueryBuilder('user')
      .select([
        'COUNT(*) as total_users',
        'COUNT(CASE WHEN user.is_active = true THEN 1 END) as active_users',
        'COUNT(CASE WHEN user.is_active = false THEN 1 END) as inactive_users',
        'COUNT(CASE WHEN user.role = :admin THEN 1 END) as admin_count',
        'COUNT(CASE WHEN user.role = :coach THEN 1 END) as coach_count',
        'COUNT(CASE WHEN user.role = :player THEN 1 END) as player_count',
      ])
      .setParameters({
        admin: UserRoles.ADMIN,
        coach: UserRoles.COACH,
        player: UserRoles.PLAYER,
      })
      .getRawOne();
  }

  // ========== AUTH SUPPORT ==========
  async updateLastLogin(id: number): Promise<void> {
    await this.userRepository.update(id, {
      last_login: new Date(),
    });
  }
  // Method findAllWithPlayers (thay cho findAll)
  async findAllWithPlayers(): Promise<User[]> {
    return await this.userRepository.find({
      relations: ['player'],
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        is_active: true,
        created_at: true,
        last_login: true,
        player: {
          id: true,
          first_name: true,
          last_name: true,
          gender: true,
          position: true,
          jersey_number: true,
          skill_level: true,
          avatar_url: true,
          height: true,
          hometown: true,
        },
      },
    });
  }
  // Method hardDelete
  async hardDelete(id: number): Promise<{ message: string }> {
    const userWithPlayer = await this.findOneWithPlayer(id);

    await this.dataSource.transaction(async (manager) => {
      // Delete player first (foreign key constraint)
      await manager.delete(Player, userWithPlayer.player.id);
      // Delete user
      await manager.delete(User, id);
    });

    console.log(
      `💀 HARD DELETE: User ${userWithPlayer.email} permanently removed`,
    );
    return { message: 'User permanently deleted' };
  }
}
