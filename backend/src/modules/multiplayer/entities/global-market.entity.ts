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
import { ResourceType } from './trade.entity';

export { ResourceType };

export enum MarketOrderType {
  BUY = 'buy',
  SELL = 'sell',
}

@Entity('global_market')
export class GlobalMarket {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  cityId: string;

  @ManyToOne(() => City)
  @JoinColumn({ name: 'cityId' })
  city: City;

  @Column({
    type: 'enum',
    enum: MarketOrderType,
  })
  orderType: MarketOrderType;

  @Column({
    type: 'enum',
    enum: ResourceType,
  })
  resourceType: ResourceType;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  amount: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  pricePerUnit: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  filledAmount: number;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
