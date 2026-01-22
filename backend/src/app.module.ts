import { Module, OnModuleInit, Logger } from '@nestjs/common';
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

const logger = new Logger('AppModule');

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
        try {
          const store = await redisStore({
            socket: {
              host: process.env.REDIS_HOST || 'localhost',
              port: parseInt(process.env.REDIS_PORT || '6379'),
            },
            password: process.env.REDIS_PASSWORD || undefined,
          });
          logger.log('✅ Redis cache connected');
          return {
            store: store as any,
          };
        } catch (error) {
          logger.warn('⚠️  Redis connection failed, using in-memory cache. Make sure Redis is running for production.');
          logger.warn('💡 To start Redis: redis-server (or install Redis)');
          return {
            store: 'memory',
          };
        }
      },
    }),
    BullModule.forRootAsync({
      useFactory: () => {
        const redisHost = process.env.REDIS_HOST || 'localhost';
        const redisPort = parseInt(process.env.REDIS_PORT || '6379');
        const redisPassword = process.env.REDIS_PASSWORD || undefined;
        
        return {
          connection: {
            host: redisHost,
            port: redisPort,
            password: redisPassword,
            retryStrategy: (times: number) => {
              // Stop immediately to prevent error spam
              if (times > 1) {
                return null; // Stop retrying immediately
              }
              return null; // Don't retry at all
            },
            maxRetriesPerRequest: null,
            enableOfflineQueue: false, // Don't queue commands when offline
            lazyConnect: true, // Don't connect immediately
            // Suppress connection errors
            socket: {
              reconnectStrategy: (times: number) => {
                if (times > 3) {
                  return false; // Stop reconnecting
                }
                return Math.min(times * 200, 2000);
              },
            },
            // Suppress error events
            showFriendlyErrorStack: false,
            enableReadyCheck: false,
          },
        };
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
    // Start simulation when app starts (don't block app startup)
    // Use setTimeout to run after app is fully initialized
    setTimeout(async () => {
      try {
        await this.simulationService.startSimulation();
      } catch (error) {
        // Suppress Redis errors - they're already handled
        const errorMessage = error?.message || '';
        if (!errorMessage.includes('ECONNREFUSED') && !errorMessage.includes('timeout')) {
          logger.error('Failed to start simulation:', error);
        }
        // App will continue running even if simulation fails to start
      }
    }, 1000); // Wait 1 second for app to fully initialize
  }
}
