import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Trade } from './entities/trade.entity';
import { GlobalMarket } from './entities/global-market.entity';
import { MultiplayerService } from './multiplayer.service';
import { MultiplayerController } from './multiplayer.controller';
import { CityModule } from '../city/city.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Trade, GlobalMarket]),
    CityModule,
  ],
  controllers: [MultiplayerController],
  providers: [MultiplayerService],
  exports: [MultiplayerService],
})
export class MultiplayerModule {}
