import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Player } from '../../entities/player.entity';
import { UpdatePlayerDto } from './dto/update-player.dto';
import { Genders } from '../../enums/genders.enum';
import { Positions } from '../../enums/positions.enum';
import { SkillLevels } from '../../enums/skill-levels.enum';

@Injectable()
export class PlayerService {
  constructor(
    @InjectRepository(Player)
    private playerRepository: Repository<Player>,
  ) {}

  // ========== READ OPERATIONS ==========
  async findAll(): Promise<Player[]> {
    return await this.playerRepository.find({
      relations: ['user', 'teams'],
      select: {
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
        phone: true,
        join_date: true,
        user: {
          id: true,
          email: true,
          is_active: true,
        },
      },
    });
  }

  async findOne(id: number): Promise<Player> {
    const player = await this.playerRepository.findOne({
      where: { id },
      relations: ['user', 'teams'],
    });

    if (!player) {
      throw new NotFoundException(`Player with ID ${id} not found`);
    }

    return player;
  }

  async findByUserId(userId: number): Promise<Player | null> {
    return await this.playerRepository.findOne({
      where: { user_id: userId },
      relations: ['user', 'teams'],
    });
  }

  async findByGender(gender: Genders): Promise<Player[]> {
    return await this.playerRepository.find({
      where: { gender },
      relations: ['user'],
      order: { jersey_number: 'ASC' },
    });
  }

  async findBySkillLevel(skillLevel: SkillLevels): Promise<Player[]> {
    return await this.playerRepository.find({
      where: { skill_level: skillLevel },
      relations: ['user'],
      order: { jersey_number: 'ASC' },
    });
  }

  async findByPosition(position: Positions): Promise<Player[]> {
    return await this.playerRepository.find({
      where: { position },
      relations: ['user'],
      order: { jersey_number: 'ASC' },
    });
  }

  async searchPlayers(searchTerm: string): Promise<Player[]> {
    return await this.playerRepository
      .createQueryBuilder('player')
      .leftJoinAndSelect('player.user', 'user')
      .leftJoinAndSelect('player.teams', 'teams')
      .where('player.first_name ILIKE :term', { term: `%${searchTerm}%` })
      .orWhere('player.last_name ILIKE :term', { term: `%${searchTerm}%` })
      .orWhere('user.username ILIKE :term', { term: `%${searchTerm}%` })
      .orWhere('player.hometown ILIKE :term', { term: `%${searchTerm}%` })
      .orderBy('player.jersey_number', 'ASC')
      .getMany();
  }

  // ========== UPDATE OPERATIONS ==========
  async update(id: number, updatePlayerDto: UpdatePlayerDto): Promise<Player> {
    const player = await this.findOne(id);

    // Convert date strings to Date objects if provided
    if (updatePlayerDto.date_of_birth) {
      updatePlayerDto.date_of_birth = new Date(
        updatePlayerDto.date_of_birth,
      ) as any;
    }

    if (updatePlayerDto.join_date) {
      updatePlayerDto.join_date = new Date(updatePlayerDto.join_date) as any;
    }

    // Update player data
    Object.assign(player, updatePlayerDto);

    console.log(
      `📝 Updated player: ${player.first_name} ${player.last_name} (#${player.jersey_number})`,
    );

    return await this.playerRepository.save(player);
  }

  // ========== STATISTICS ==========
  async getPlayerStats(): Promise<any> {
    return await this.playerRepository
      .createQueryBuilder('player')
      .leftJoin('player.user', 'user')
      .select([
        'COUNT(*) as total_players',
        'COUNT(CASE WHEN player.gender = :male THEN 1 END) as male_players',
        'COUNT(CASE WHEN player.gender = :female THEN 1 END) as female_players',
        'COUNT(CASE WHEN player.skill_level = :pro THEN 1 END) as pro_players',
        'COUNT(CASE WHEN player.skill_level = :middle THEN 1 END) as middle_players',
        'COUNT(CASE WHEN user.is_active = true THEN 1 END) as active_players',
        'COUNT(CASE WHEN user.is_active = false THEN 1 END) as inactive_players',
      ])
      .setParameters({
        male: Genders.MALE,
        female: Genders.FEMALE,
        pro: SkillLevels.PRO,
        middle: SkillLevels.MIDDLE,
      })
      .getRawOne();
  }

  async getPositionStats(): Promise<any[]> {
    return await this.playerRepository
      .createQueryBuilder('player')
      .select('player.position', 'position')
      .addSelect('COUNT(*)', 'count')
      .groupBy('player.position')
      .orderBy('count', 'DESC')
      .getRawMany();
  }

  async getAgeStats(): Promise<any> {
    return await this.playerRepository
      .createQueryBuilder('player')
      .select('AVG(EXTRACT(YEAR FROM AGE(player.date_of_birth)))', 'avg_age')
      .addSelect('MIN(EXTRACT(YEAR FROM AGE(player.date_of_birth)))', 'min_age')
      .addSelect('MAX(EXTRACT(YEAR FROM AGE(player.date_of_birth)))', 'max_age')
      .getRawOne();
  }

  // ========== TEAM-RELATED ==========
  async getMaleTeam(): Promise<Player[]> {
    return await this.findByGender(Genders.MALE);
  }

  async getFemaleTeam(): Promise<Player[]> {
    return await this.findByGender(Genders.FEMALE);
  }

  async getPlayersWithoutTeam(): Promise<Player[]> {
    return await this.playerRepository
      .createQueryBuilder('player')
      .leftJoinAndSelect('player.user', 'user')
      .leftJoinAndSelect('player.teams', 'teams')
      .where('teams.id IS NULL')
      .orderBy('player.jersey_number', 'ASC')
      .getMany();
  }

  // ========== JERSEY MANAGEMENT (Updated - No unique constraint) ==========
  async getUsedJerseyNumbers(): Promise<number[]> {
    const result = await this.playerRepository
      .createQueryBuilder('player')
      .select('DISTINCT player.jersey_number', 'jersey_number') // ✅ Added DISTINCT since duplicates allowed
      .orderBy('player.jersey_number', 'ASC')
      .getRawMany();

    return result.map((item) => item.jersey_number);
  }

  async getAvailableJerseyNumbers(): Promise<number[]> {
    const usedNumbers = await this.getUsedJerseyNumbers();
    const allNumbers = Array.from({ length: 99 }, (_, i) => i + 1);
    return allNumbers.filter((num) => !usedNumbers.includes(num));
  }

  // ✅ NEW METHOD - Get jersey number usage count
  async getJerseyNumberUsage(): Promise<
    { jersey_number: number; count: number }[]
  > {
    return await this.playerRepository
      .createQueryBuilder('player')
      .select('player.jersey_number', 'jersey_number')
      .addSelect('COUNT(*)', 'count')
      .groupBy('player.jersey_number')
      .orderBy('player.jersey_number', 'ASC')
      .getRawMany()
      .then((results) =>
        results.map((item) => ({
          jersey_number: parseInt(item.jersey_number),
          count: parseInt(item.count),
        })),
      );
  }
}
