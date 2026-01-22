import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { City } from './entities/city.entity';
import { CreateCityDto } from './dto/create-city.dto';

@Injectable()
export class CityService {
  constructor(
    @InjectRepository(City)
    private cityRepository: Repository<City>,
  ) {}

  async create(userId: string, createCityDto: CreateCityDto): Promise<City> {
    const initialMoney = parseFloat(process.env.INITIAL_MONEY || '10000');
    const initialEnergy = parseInt(process.env.INITIAL_ENERGY || '100');

    const city = this.cityRepository.create({
      userId,
      name: createCityDto.name,
      money: initialMoney,
      energy: initialEnergy,
      maxEnergy: initialEnergy,
      mapData: {
        width: createCityDto.width || 20,
        height: createCityDto.height || 20,
        grid: Array(createCityDto.height || 20)
          .fill(null)
          .map(() => Array(createCityDto.width || 20).fill(0)),
      },
      lastSimulationTick: new Date(),
      lastActiveAt: new Date(),
    });

    return this.cityRepository.save(city);
  }

  async findOne(id: string): Promise<City> {
    const city = await this.cityRepository.findOne({
      where: { id },
      relations: ['buildings'],
    });
    if (!city) {
      throw new NotFoundException('City not found');
    }
    return city;
  }

  async findByUserId(userId: string): Promise<City[]> {
    return this.cityRepository.find({
      where: { userId },
      relations: ['buildings'],
      order: { createdAt: 'DESC' },
    });
  }

  async findAll(): Promise<City[]> {
    return this.cityRepository.find({
      relations: ['buildings'],
    });
  }

  async updateMoney(cityId: string, amount: number): Promise<City> {
    const city = await this.findOne(cityId);
    city.money = parseFloat(city.money.toString()) + amount;
    if (city.money < 0) {
      throw new BadRequestException('Insufficient funds');
    }
    return this.cityRepository.save(city);
  }

  async updateEnergy(cityId: string, amount: number): Promise<City> {
    const city = await this.findOne(cityId);
    city.energy = Math.max(0, Math.min(city.maxEnergy, city.energy + amount));
    return this.cityRepository.save(city);
  }

  async updatePopulation(cityId: string, amount: number): Promise<City> {
    const city = await this.findOne(cityId);
    city.population = Math.max(0, city.population + amount);
    return this.cityRepository.save(city);
  }

  async updateLastActive(cityId: string): Promise<void> {
    await this.cityRepository.update(cityId, {
      lastActiveAt: new Date(),
    });
  }

  async updateLastSimulationTick(cityId: string): Promise<void> {
    await this.cityRepository.update(cityId, {
      lastSimulationTick: new Date(),
    });
  }

  async save(city: City): Promise<City> {
    return this.cityRepository.save(city);
  }
}
