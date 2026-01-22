import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Trade, TradeStatus, ResourceType } from './entities/trade.entity';
import { GlobalMarket, MarketOrderType } from './entities/global-market.entity';
import { CityService } from '../city/city.service';

@Injectable()
export class MultiplayerService {
  constructor(
    @InjectRepository(Trade)
    private tradeRepository: Repository<Trade>,
    @InjectRepository(GlobalMarket)
    private marketRepository: Repository<GlobalMarket>,
    private cityService: CityService,
  ) {}

  // Trade System
  async createTrade(
    fromCityId: string,
    toCityId: string,
    resourceType: ResourceType,
    amount: number,
    price: number,
    message?: string,
  ): Promise<Trade> {
    if (fromCityId === toCityId) {
      throw new BadRequestException('Cannot trade with yourself');
    }

    const fromCity = await this.cityService.findOne(fromCityId);
    const toCity = await this.cityService.findOne(toCityId);

    // Validate resources
    await this.validateTradeResources(fromCityId, resourceType, amount);

    const trade = this.tradeRepository.create({
      fromCityId,
      toCityId,
      resourceType,
      amount,
      price,
      message,
      status: TradeStatus.PENDING,
    });

    return this.tradeRepository.save(trade);
  }

  async acceptTrade(tradeId: string, cityId: string): Promise<Trade> {
    const trade = await this.tradeRepository.findOne({ where: { id: tradeId } });
    if (!trade) {
      throw new NotFoundException('Trade not found');
    }

    if (trade.toCityId !== cityId) {
      throw new BadRequestException('You can only accept trades sent to you');
    }

    if (trade.status !== TradeStatus.PENDING) {
      throw new BadRequestException('Trade is not pending');
    }

    // Check if buyer has enough money
    const toCity = await this.cityService.findOne(trade.toCityId);
    const totalCost = trade.amount * trade.price;
    if (parseFloat(toCity.money.toString()) < totalCost) {
      throw new BadRequestException('Insufficient funds');
    }

    // Execute trade
    await this.executeTrade(trade);

    trade.status = TradeStatus.ACCEPTED;
    return this.tradeRepository.save(trade);
  }

  async rejectTrade(tradeId: string, cityId: string): Promise<Trade> {
    const trade = await this.tradeRepository.findOne({ where: { id: tradeId } });
    if (!trade) {
      throw new NotFoundException('Trade not found');
    }

    if (trade.toCityId !== cityId) {
      throw new BadRequestException('You can only reject trades sent to you');
    }

    trade.status = TradeStatus.REJECTED;
    return this.tradeRepository.save(trade);
  }

  async getTradesForCity(cityId: string): Promise<Trade[]> {
    return this.tradeRepository.find({
      where: [{ fromCityId: cityId }, { toCityId: cityId }],
      relations: ['fromCity', 'toCity'],
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  // Global Market System
  async createMarketOrder(
    cityId: string,
    orderType: MarketOrderType,
    resourceType: ResourceType,
    amount: number,
    pricePerUnit: number,
  ): Promise<GlobalMarket> {
    // Validate resources for sell orders
    if (orderType === MarketOrderType.SELL) {
      await this.validateTradeResources(cityId, resourceType, amount);
    }

    const order = this.marketRepository.create({
      cityId,
      orderType,
      resourceType,
      amount,
      pricePerUnit,
      filledAmount: 0,
      isActive: true,
    });

    return this.marketRepository.save(order);
  }

  async matchMarketOrders(): Promise<void> {
    // Get all active buy and sell orders
    const buyOrders = await this.marketRepository.find({
      where: { orderType: MarketOrderType.BUY, isActive: true },
      order: { pricePerUnit: 'DESC', createdAt: 'ASC' },
    });

    const sellOrders = await this.marketRepository.find({
      where: { orderType: MarketOrderType.SELL, isActive: true },
      order: { pricePerUnit: 'ASC', createdAt: 'ASC' },
    });

    // Match orders
    for (const buyOrder of buyOrders) {
      for (const sellOrder of sellOrders) {
        if (
          buyOrder.resourceType === sellOrder.resourceType &&
          buyOrder.pricePerUnit >= sellOrder.pricePerUnit &&
          buyOrder.isActive &&
          sellOrder.isActive
        ) {
          await this.executeMarketTrade(buyOrder, sellOrder);
        }
      }
    }
  }

  async getMarketOrders(resourceType?: ResourceType): Promise<GlobalMarket[]> {
    const where: any = { isActive: true };
    if (resourceType) {
      where.resourceType = resourceType;
    }
    return this.marketRepository.find({
      where,
      relations: ['city'],
      order: { pricePerUnit: 'ASC' },
      take: 100,
    });
  }

  // Leaderboard
  async getLeaderboard(limit: number = 100): Promise<any[]> {
    // Get top cities by various metrics
    const cities = await this.cityService.findAll();
    
    return cities
      .map((city) => ({
        cityId: city.id,
        cityName: city.name,
        userId: city.userId,
        population: city.population,
        money: parseFloat(city.money.toString()),
        happiness: city.happiness,
        score: this.calculateCityScore(city),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  private calculateCityScore(city: any): number {
    const money = parseFloat(city.money.toString());
    return city.population * 10 + money * 0.1 + city.happiness * 5;
  }

  private async validateTradeResources(
    cityId: string,
    resourceType: ResourceType,
    amount: number,
  ): Promise<void> {
    const city = await this.cityService.findOne(cityId);

    switch (resourceType) {
      case ResourceType.MONEY:
        if (parseFloat(city.money.toString()) < amount) {
          throw new BadRequestException('Insufficient money');
        }
        break;
      case ResourceType.ENERGY:
        if (city.energy < amount) {
          throw new BadRequestException('Insufficient energy');
        }
        break;
      case ResourceType.POPULATION:
        if (city.population < amount) {
          throw new BadRequestException('Insufficient population');
        }
        break;
    }
  }

  private async executeTrade(trade: Trade): Promise<void> {
    const totalCost = trade.amount * trade.price;

    // Transfer resources
    switch (trade.resourceType) {
      case ResourceType.MONEY:
        await this.cityService.updateMoney(trade.fromCityId, -trade.amount);
        await this.cityService.updateMoney(trade.toCityId, trade.amount);
        break;
      case ResourceType.ENERGY:
        await this.cityService.updateEnergy(trade.fromCityId, -trade.amount);
        await this.cityService.updateEnergy(trade.toCityId, trade.amount);
        break;
      case ResourceType.POPULATION:
        await this.cityService.updatePopulation(trade.fromCityId, -trade.amount);
        await this.cityService.updatePopulation(trade.toCityId, trade.amount);
        break;
    }

    // Transfer payment
    await this.cityService.updateMoney(trade.toCityId, -totalCost);
    await this.cityService.updateMoney(trade.fromCityId, totalCost);

    trade.status = TradeStatus.COMPLETED;
    await this.tradeRepository.save(trade);
  }

  private async executeMarketTrade(buyOrder: GlobalMarket, sellOrder: GlobalMarket): Promise<void> {
    const availableBuy = buyOrder.amount - buyOrder.filledAmount;
    const availableSell = sellOrder.amount - sellOrder.filledAmount;
    const tradeAmount = Math.min(availableBuy, availableSell);
    const tradePrice = sellOrder.pricePerUnit; // Use seller's price

    // Execute the trade
    const totalCost = tradeAmount * tradePrice;

    // Transfer resources
    switch (buyOrder.resourceType) {
      case ResourceType.MONEY:
        await this.cityService.updateMoney(sellOrder.cityId, -tradeAmount);
        await this.cityService.updateMoney(buyOrder.cityId, tradeAmount);
        break;
      case ResourceType.ENERGY:
        await this.cityService.updateEnergy(sellOrder.cityId, -tradeAmount);
        await this.cityService.updateEnergy(buyOrder.cityId, tradeAmount);
        break;
      case ResourceType.POPULATION:
        await this.cityService.updatePopulation(sellOrder.cityId, -tradeAmount);
        await this.cityService.updatePopulation(buyOrder.cityId, tradeAmount);
        break;
    }

    // Transfer payment
    await this.cityService.updateMoney(buyOrder.cityId, -totalCost);
    await this.cityService.updateMoney(sellOrder.cityId, totalCost);

    // Update order fills
    buyOrder.filledAmount += tradeAmount;
    sellOrder.filledAmount += tradeAmount;

    if (buyOrder.filledAmount >= buyOrder.amount) {
      buyOrder.isActive = false;
    }
    if (sellOrder.filledAmount >= sellOrder.amount) {
      sellOrder.isActive = false;
    }

    await this.marketRepository.save([buyOrder, sellOrder]);
  }
}
