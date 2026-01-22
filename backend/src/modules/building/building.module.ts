import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Building } from './entities/building.entity';
import { BuildingService } from './building.service';
import { BuildingController } from './building.controller';
import { CityModule } from '../city/city.module';

@Module({
  imports: [TypeOrmModule.forFeature([Building]), CityModule],
  controllers: [BuildingController],
  providers: [BuildingService],
  exports: [BuildingService],
})
export class BuildingModule {}
