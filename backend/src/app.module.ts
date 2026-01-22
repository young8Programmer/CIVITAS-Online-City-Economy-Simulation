import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheModule } from '@nestjs/cache-manager';
import { BullModule } from '@nestjs/bullmq';
import { redisStore } from 'cache-manager-redis-store';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseConfig } from './config/database.config';
import { UserModule } from './modules/user/user.module';
import { CityModule } from './modules/city/city.module';
import { BuildingModule } from './modules/building/building.module';
import { EconomyModule } from './modules/economy/economy.module';
import { SimulationModule } from './modules/simulation/simulation.module';
import { MultiplayerModule } from './modules/multiplayer/multiplayer.module';
import { GameGateway } from './gateways/game.gateway';
import { SimulationService } from './modules/simulation/simulation.service';
import { SimulationService } from './modules/simulation/simulation.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      useClass: DatabaseConfig,
    }),
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: async () => {
        const store = await redisStore({
          socket: {
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT || '6379'),
          },
          password: process.env.REDIS_PASSWORD || undefined,
        });
        return {
          store: () => store,
        };
      },
    }),
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        password: process.env.REDIS_PASSWORD || undefined,
      },
    }),
    UserModule,
    CityModule,
    BuildingModule,
    EconomyModule,
    SimulationModule,
    MultiplayerModule,
  ],
  controllers: [AppController],
  providers: [AppService, GameGateway],
})
export class AppModule implements OnModuleInit {
  constructor(private simulationService: SimulationService) {}

  async onModuleInit() {
    // Start simulation when app starts
    await this.simulationService.startSimulation();
  }
}
