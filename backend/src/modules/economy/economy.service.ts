import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EconomyTransaction, TransactionType } from './entities/economy-transaction.entity';
import { CityService } from '../city/city.service';
import { BuildingService } from '../building/building.service';

@Injectable()
export class EconomyService {
  constructor(
    @InjectRepository(EconomyTransaction)
    private transactionRepository: Repository<EconomyTransaction>,
    private cityService: CityService,
    private buildingService: BuildingService,
  ) {}

  async calculateCityIncome(cityId: string): Promise<number> {
    const city = await this.cityService.findOne(cityId);
    const buildings = await this.buildingService.findAllByCity(cityId);
    
    let totalIncome = 0;
    for (const building of buildings) {
      if (building.isActive) {
        totalIncome += parseFloat(building.income.toString());
      }
    }

    // Tax income based on population
    const taxRate = 0.1; // 10% tax rate
    const taxIncome = city.population * taxRate;
    totalIncome += taxIncome;

    return totalIncome;
  }

  async calculateCityExpenses(cityId: string): Promise<number> {
    const city = await this.cityService.findOne(cityId);
    const buildings = await this.buildingService.findAllByCity(cityId);
    
    let totalExpenses = 0;
    for (const building of buildings) {
      if (building.isActive) {
        totalExpenses += parseFloat(building.expense.toString());
      }
    }

    // Base city maintenance
    const baseMaintenance = 50;
    totalExpenses += baseMaintenance;

    return totalExpenses;
  }

  async processTick(cityId: string): Promise<void> {
    const income = await this.calculateCityIncome(cityId);
    const expenses = await this.calculateCityExpenses(cityId);
    const netIncome = income - expenses;

    // Update city money
    await this.cityService.updateMoney(cityId, netIncome);

    // Record transactions
    if (income > 0) {
      await this.createTransaction(cityId, TransactionType.INCOME, income, 'Building income and taxes');
    }
    if (expenses > 0) {
      await this.createTransaction(cityId, TransactionType.EXPENSE, -expenses, 'City maintenance and building expenses');
    }
  }

  async createTransaction(
    cityId: string,
    type: TransactionType,
    amount: number,
    description?: string,
    metadata?: Record<string, any>,
  ): Promise<EconomyTransaction> {
    const transaction = this.transactionRepository.create({
      cityId,
      type,
      amount,
      description,
      metadata,
    });
    return this.transactionRepository.save(transaction);
  }

  async getTransactionHistory(cityId: string, limit: number = 50): Promise<EconomyTransaction[]> {
    return this.transactionRepository.find({
      where: { cityId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async getCityBalance(cityId: string): Promise<{ income: number; expenses: number; net: number }> {
    const income = await this.calculateCityIncome(cityId);
    const expenses = await this.calculateCityExpenses(cityId);
    return {
      income,
      expenses,
      net: income - expenses,
    };
  }
}
