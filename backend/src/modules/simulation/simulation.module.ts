import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { SimulationService } from './simulation.service';
import { SimulationProcessor } from './simulation.processor';
import { CityModule } from '../city/city.module';
import { BuildingModule } from '../building/building.module';
import { EconomyModule } from '../economy/economy.module';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'simulation',
    }),
    CityModule,
    BuildingModule,
    EconomyModule,
  ],
  providers: [SimulationService, SimulationProcessor],
  exports: [SimulationService],
})
export class SimulationModule {}
