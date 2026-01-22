import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { CityService } from '../city/city.service';
import { EconomyService } from '../economy/economy.service';
import { BuildingService } from '../building/building.service';

@Injectable()
export class SimulationService {
  constructor(
    @InjectQueue('simulation') private simulationQueue: Queue,
    private cityService: CityService,
    private economyService: EconomyService,
    private buildingService: BuildingService,
  ) {}

  async startSimulation(): Promise<void> {
    const tickInterval = parseInt(process.env.SIMULATION_TICK_INTERVAL || '60000'); // 1 minute default

    // Try to schedule recurring simulation tick with BullMQ
    // If Redis is not available, this will fail and we'll use fallback
    try {
      // Add a timeout to prevent hanging
      const addPromise = this.simulationQueue.add(
        'tick',
        {},
        {
          repeat: {
            every: tickInterval,
          },
        },
      );
      
      // Wait with timeout
      await Promise.race([
        addPromise,
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Queue connection timeout')), 2000)
        ),
      ]);
      
      console.log(`✅ Simulation started with ${tickInterval}ms interval (using BullMQ)`);
    } catch (error: any) {
      // Redis/BullMQ unavailable, use fallback simulation
      // Suppress connection errors - they're already handled
      if (!error?.message?.includes('timeout') && 
          !error?.code?.includes('ECONNREFUSED')) {
        console.warn('⚠️  Redis queue unavailable. Simulation will run without background jobs.');
        console.warn('💡 To enable background simulation, start Redis: redis-server');
      }
      this.startFallbackSimulation();
    }
  }

  private startFallbackSimulation(): void {
    const tickInterval = parseInt(process.env.SIMULATION_TICK_INTERVAL || '60000');
    setInterval(async () => {
      try {
        await this.processSimulationTick();
      } catch (error) {
        console.error('Error in fallback simulation tick:', error);
      }
    }, tickInterval);
    console.log(`✅ Fallback simulation started with ${tickInterval}ms interval`);
  }

  async processSimulationTick(): Promise<void> {
    // Get all active cities
    const cities = await this.cityService.findAll(); // We need to add this method

    for (const city of cities) {
      try {
        // Calculate offline time if enabled
        if (process.env.OFFLINE_PROGRESSION_ENABLED === 'true' && city.lastSimulationTick) {
          const now = new Date();
          const lastTick = new Date(city.lastSimulationTick);
          const timeDiff = now.getTime() - lastTick.getTime();
          const ticksToProcess = Math.floor(timeDiff / parseInt(process.env.SIMULATION_TICK_INTERVAL || '60000'));

          // Process multiple ticks for offline progression (max 24 hours)
          const maxTicks = Math.min(ticksToProcess, 1440); // 24 hours max
          for (let i = 0; i < maxTicks; i++) {
            await this.processCityTick(city.id);
          }
        } else {
          await this.processCityTick(city.id);
        }

        // Update last simulation tick
        await this.cityService.updateLastSimulationTick(city.id);
      } catch (error) {
        console.error(`Error processing tick for city ${city.id}:`, error);
      }
    }
  }

  private async processCityTick(cityId: string): Promise<void> {
    // Process economy
    await this.economyService.processTick(cityId);

    // Update city stats based on buildings
    const city = await this.cityService.findOne(cityId);
    const buildings = await this.buildingService.findAllByCity(cityId);

    // Calculate total energy production and consumption
    let totalEnergyProduction = 0;
    let totalEnergyConsumption = 0;
    let totalPopulationCapacity = 0;

    for (const building of buildings) {
      if (building.isActive) {
        totalEnergyProduction += building.energyProduction || 0;
        totalEnergyConsumption += building.energyConsumption || 0;
        totalPopulationCapacity += building.populationCapacity || 0;
      }
    }

    // Update energy
    const netEnergy = totalEnergyProduction - totalEnergyConsumption;
    if (netEnergy !== 0) {
      await this.cityService.updateEnergy(cityId, netEnergy);
    }

    // Update max energy based on power plants
    const updatedCity = await this.cityService.findOne(cityId);
    if (totalEnergyProduction > 0) {
      updatedCity.maxEnergy = Math.max(updatedCity.maxEnergy, totalEnergyProduction);
      await this.cityService.save(updatedCity);
    }

    // Update population based on capacity (gradual growth)
    if (totalPopulationCapacity > city.population) {
      const growthRate = 0.01; // 1% growth per tick
      const growth = Math.ceil((totalPopulationCapacity - city.population) * growthRate);
      if (growth > 0) {
        await this.cityService.updatePopulation(cityId, growth);
      }
    }

    // Update happiness based on various factors
    const happiness = this.calculateHappiness(city, buildings);
    city.happiness = happiness;
    await this.cityService.save(city);
  }

  private calculateHappiness(city: any, buildings: any[]): number {
    let happiness = 50; // Base happiness

    // Population vs capacity ratio
    const totalCapacity = buildings.reduce((sum, b) => sum + (b.populationCapacity || 0), 0);
    if (totalCapacity > 0) {
      const occupancyRate = city.population / totalCapacity;
      if (occupancyRate < 0.8) {
        happiness += 20; // Not overcrowded
      } else if (occupancyRate > 1.2) {
        happiness -= 30; // Overcrowded
      }
    }

    // Energy availability
    const energyRatio = city.energy / city.maxEnergy;
    if (energyRatio > 0.8) {
      happiness += 15;
    } else if (energyRatio < 0.3) {
      happiness -= 25;
    }

    // Money availability
    const money = parseFloat(city.money.toString());
    if (money > 50000) {
      happiness += 10;
    } else if (money < 1000) {
      happiness -= 20;
    }

    return Math.max(0, Math.min(100, happiness));
  }
}
