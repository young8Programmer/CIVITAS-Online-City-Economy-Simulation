import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Building } from '../../building/entities/building.entity';

@Entity('cities')
export class City {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column('uuid')
  userId: string;

  @ManyToOne(() => User, (user) => user.cities)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'int', default: 0 })
  population: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 10000 })
  money: number;

  @Column({ type: 'int', default: 100 })
  energy: number;

  @Column({ type: 'int', default: 100 })
  maxEnergy: number;

  @Column({ type: 'int', default: 0 })
  happiness: number;

  @Column({ type: 'json', nullable: true })
  mapData: {
    width: number;
    height: number;
    grid: number[][];
  };

  @Column({ type: 'timestamp', nullable: true })
  lastSimulationTick: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastActiveAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Building, (building) => building.city)
  buildings: Building[];
}
