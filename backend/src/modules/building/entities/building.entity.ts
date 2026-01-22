import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { City } from '../../city/entities/city.entity';

export enum BuildingType {
  HOUSE = 'house',
  FACTORY = 'factory',
  POWER_PLANT = 'power_plant',
  MARKET = 'market',
  COMMERCIAL = 'commercial',
  INDUSTRIAL = 'industrial',
}

export enum ZoneType {
  RESIDENTIAL = 'residential',
  INDUSTRIAL = 'industrial',
  COMMERCIAL = 'commercial',
}

@Entity('buildings')
export class Building {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  cityId: string;

  @ManyToOne(() => City, (city) => city.buildings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'cityId' })
  city: City;

  @Column({
    type: 'enum',
    enum: BuildingType,
  })
  type: BuildingType;

  @Column({ type: 'int', default: 1 })
  level: number;

  @Column({ type: 'int' })
  x: number;

  @Column({ type: 'int' })
  y: number;

  @Column({ type: 'int', default: 1 })
  width: number;

  @Column({ type: 'int', default: 1 })
  height: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  income: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  expense: number;

  @Column({ type: 'int', default: 0 })
  energyConsumption: number;

  @Column({ type: 'int', default: 0 })
  energyProduction: number;

  @Column({ type: 'int', default: 0 })
  populationCapacity: number;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
