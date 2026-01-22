import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EconomyTransaction } from './entities/economy-transaction.entity';
import { EconomyService } from './economy.service';
import { EconomyController } from './economy.controller';
import { CityModule } from '../city/city.module';
import { BuildingModule } from '../building/building.module';

@Module({
  imports: [TypeOrmModule.forFeature([EconomyTransaction]), CityModule, BuildingModule],
  controllers: [EconomyController],
  providers: [EconomyService],
  exports: [EconomyService],
})
export class EconomyModule {}
