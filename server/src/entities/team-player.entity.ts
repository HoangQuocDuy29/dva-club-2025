import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Team } from './team.entity';
import { Player } from './player.entity';

@Entity('tbl_team_players')
export class TeamPlayer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  team_id: number;

  @Column({ type: 'integer' })
  player_id: number;

  @Column({ type: 'boolean', default: false })
  is_captain: boolean;

  @Column({ type: 'date' })
  joined_team_date: Date;

  @CreateDateColumn()
  created_at: Date;

  @ManyToOne(() => Team)
  @JoinColumn({ name: 'team_id' })
  team: Team;

  @ManyToOne(() => Player)
  @JoinColumn({ name: 'player_id' })
  player: Player;
}
