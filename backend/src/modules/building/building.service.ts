import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Building, BuildingType } from './entities/building.entity';
import { City } from '../city/entities/city.entity';
import { CityService } from '../city/city.service';
import { CreateBuildingDto } from './dto/create-building.dto';

// Building configuration type
type BuildingConfig = {
  baseCost: number;
  baseIncome: number;
  baseExpense: number;
  energyConsumption: number;
  populationCapacity: number;
  incomeMultiplier: number;
  expenseMultiplier: number;
  energyProduction?: number;
};

// Building configuration
const BUILDING_CONFIG: Record<BuildingType, BuildingConfig> = {
  [BuildingType.HOUSE]: {
    baseCost: 500,
    baseIncome: 0,
    baseExpense: 10,
    energyConsumption: 5,
    populationCapacity: 10,
    incomeMultiplier: 0,
    expenseMultiplier: 1.2,
  },
  [BuildingType.FACTORY]: {
    baseCost: 2000,
    baseIncome: 100,
    baseExpense: 50,
    energyConsumption: 20,
    populationCapacity: 0,
    incomeMultiplier: 1.5,
    expenseMultiplier: 1.3,
  },
  [BuildingType.POWER_PLANT]: {
    baseCost: 5000,
    baseIncome: 0,
    baseExpense: 100,
    energyConsumption: 0,
    populationCapacity: 0,
    energyProduction: 50,
    incomeMultiplier: 0,
    expenseMultiplier: 1.2,
  },
  [BuildingType.MARKET]: {
    baseCost: 1500,
    baseIncome: 50,
    baseExpense: 30,
    energyConsumption: 10,
    populationCapacity: 0,
    incomeMultiplier: 1.3,
    expenseMultiplier: 1.1,
  },
  [BuildingType.COMMERCIAL]: {
    baseCost: 1000,
    baseIncome: 75,
    baseExpense: 25,
    energyConsumption: 8,
    populationCapacity: 0,
    incomeMultiplier: 1.4,
    expenseMultiplier: 1.15,
  },
  [BuildingType.INDUSTRIAL]: {
    baseCost: 3000,
    baseIncome: 150,
    baseExpense: 75,
    energyConsumption: 30,
    populationCapacity: 0,
    incomeMultiplier: 1.6,
    expenseMultiplier: 1.4,
  },
};

@Injectable()
export class BuildingService {
  constructor(
    @InjectRepository(Building)
    private buildingRepository: Repository<Building>,
    private cityService: CityService,
  ) {}

  async create(cityId: string, createBuildingDto: CreateBuildingDto): Promise<Building> {
    const city = await this.cityService.findOne(cityId);
    const config = BUILDING_CONFIG[createBuildingDto.type];

    if (!config) {
      throw new BadRequestException('Invalid building type');
    }

    // Calculate cost
    const cost = config.baseCost * Math.pow(1.5, createBuildingDto.level - 1);

    // Check if city has enough money
    if (parseFloat(city.money.toString()) < cost) {
      throw new BadRequestException('Insufficient funds');
    }

    // Check if position is valid and not occupied
    await this.validatePosition(city, createBuildingDto.x, createBuildingDto.y, createBuildingDto.width, createBuildingDto.height);

    // Calculate building stats
    const income = config.baseIncome * Math.pow(config.incomeMultiplier, createBuildingDto.level - 1);
    const expense = config.baseExpense * Math.pow(config.expenseMultiplier, createBuildingDto.level - 1);
    const energyConsumption = config.energyConsumption * createBuildingDto.level;
    const populationCapacity = config.populationCapacity * createBuildingDto.level;
    const energyProduction = (config.energyProduction || 0) * createBuildingDto.level;

    // Check energy availability
    if (energyConsumption > 0 && city.energy < energyConsumption) {
      throw new BadRequestException('Insufficient energy');
    }

    // Create building
    const building = this.buildingRepository.create({
      cityId,
      type: createBuildingDto.type,
      level: createBuildingDto.level,
      x: createBuildingDto.x,
      y: createBuildingDto.y,
      width: createBuildingDto.width || 1,
      height: createBuildingDto.height || 1,
      income,
      expense,
      energyConsumption,
      energyProduction,
      populationCapacity,
    });

    // Deduct money
    await this.cityService.updateMoney(cityId, -cost);

    // Update energy
    if (energyProduction > 0) {
      await this.cityService.updateEnergy(cityId, energyProduction);
    }
    if (energyConsumption > 0) {
      await this.cityService.updateEnergy(cityId, -energyConsumption);
    }

    // Update population if house
    if (createBuildingDto.type === BuildingType.HOUSE) {
      await this.cityService.updatePopulation(cityId, populationCapacity);
    }

    // Update map grid
    const mapData = city.mapData || { width: 20, height: 20, grid: [] };
    for (let dy = 0; dy < (createBuildingDto.height || 1); dy++) {
      for (let dx = 0; dx < (createBuildingDto.width || 1); dx++) {
        if (mapData.grid[createBuildingDto.y + dy] && mapData.grid[createBuildingDto.y + dy][createBuildingDto.x + dx] !== undefined) {
          mapData.grid[createBuildingDto.y + dy][createBuildingDto.x + dx] = 1;
        }
      }
    }
    city.mapData = mapData;
    await this.cityService.save(city);

    return this.buildingRepository.save(building);
  }

  async findAllByCity(cityId: string): Promise<Building[]> {
    return this.buildingRepository.find({
      where: { cityId },
      order: { createdAt: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Building> {
    const building = await this.buildingRepository.findOne({ where: { id } });
    if (!building) {
      throw new NotFoundException('Building not found');
    }
    return building;
  }

  async remove(id: string): Promise<void> {
    const building = await this.findOne(id);
    await this.buildingRepository.remove(building);
  }

  async upgrade(id: string): Promise<Building> {
    const building = await this.findOne(id);
    const config = BUILDING_CONFIG[building.type];
    const newLevel = building.level + 1;
    const upgradeCost = config.baseCost * Math.pow(1.5, newLevel - 1) * 0.5;

    const city = await this.cityService.findOne(building.cityId);
    if (parseFloat(city.money.toString()) < upgradeCost) {
      throw new BadRequestException('Insufficient funds');
    }

    // Update building stats
    building.level = newLevel;
    building.income = config.baseIncome * Math.pow(config.incomeMultiplier, newLevel - 1);
    building.expense = config.baseExpense * Math.pow(config.expenseMultiplier, newLevel - 1);
    building.energyConsumption = config.energyConsumption * newLevel;
    building.populationCapacity = config.populationCapacity * newLevel;
    building.energyProduction = (config.energyProduction || 0) * newLevel;

    await this.cityService.updateMoney(building.cityId, -upgradeCost);
    return this.buildingRepository.save(building);
  }

  private async validatePosition(city: City, x: number, y: number, width: number, height: number): Promise<void> {
    const mapData = city.mapData || { width: 20, height: 20, grid: [] };
    
    if (x < 0 || y < 0 || x + width > mapData.width || y + height > mapData.height) {
      throw new BadRequestException('Building position is out of bounds');
    }

    // Check if area is already occupied
    for (let dy = 0; dy < height; dy++) {
      for (let dx = 0; dx < width; dx++) {
        if (mapData.grid[y + dy] && mapData.grid[y + dy][x + dx] === 1) {
          throw new BadRequestException('Position is already occupied');
        }
      }
    }
  }
}
