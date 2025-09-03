import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  ManyToMany,
} from 'typeorm';
import { Genders } from '../enums/genders.enum';
import { Positions } from '../enums/positions.enum';
import { SkillLevels } from '../enums/skill-levels.enum';
import { User } from './user.entity';
import { Team } from './team.entity';

@Entity('tbl_players')
export class Player {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer', unique: true })
  user_id: number;

  @Column({ type: 'varchar', length: 50 })
  first_name: string;

  @Column({ type: 'varchar', length: 50 })
  last_name: string;

  @Column({ type: 'enum', enum: Genders })
  gender: Genders;

  @Column({ type: 'date' })
  date_of_birth: Date;

  @Column({ type: 'integer', nullable: true })
  height: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  hometown: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  facebook_link: string;

  @Column({ type: 'enum', enum: Positions })
  position: Positions;

  @Column({ type: 'integer' }) // ✅ BỎ UNIQUE - Cho phép jersey_number trùng
  jersey_number: number;

  @Column({ type: 'enum', enum: SkillLevels })
  skill_level: SkillLevels;

  @Column({ type: 'varchar', length: 500, nullable: true })
  avatar_url: string;

  @Column({ type: 'date' })
  join_date: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToOne(() => User, (user) => user.player)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToMany(() => Team, (team) => team.players)
  teams: Team[];
}
