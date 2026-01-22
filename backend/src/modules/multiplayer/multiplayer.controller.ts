import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { MultiplayerService } from './multiplayer.service';
import { CreateTradeDto } from './dto/create-trade.dto';
import { CreateMarketOrderDto } from './dto/create-market-order.dto';
import { ResourceType } from './entities/trade.entity';

@Controller('multiplayer')
export class MultiplayerController {
  constructor(private readonly multiplayerService: MultiplayerService) {}

  // Trade endpoints
  @Post('trade')
  async createTrade(@Body() createTradeDto: CreateTradeDto) {
    return this.multiplayerService.createTrade(
      createTradeDto.fromCityId,
      createTradeDto.toCityId,
      createTradeDto.resourceType,
      createTradeDto.amount,
      createTradeDto.price,
      createTradeDto.message,
    );
  }

  @Post('trade/:id/accept')
  async acceptTrade(@Param('id') id: string, @Query('cityId') cityId: string) {
    return this.multiplayerService.acceptTrade(id, cityId);
  }

  @Post('trade/:id/reject')
  async rejectTrade(@Param('id') id: string, @Query('cityId') cityId: string) {
    return this.multiplayerService.rejectTrade(id, cityId);
  }

  @Get('trade/city/:cityId')
  async getTrades(@Param('cityId') cityId: string) {
    return this.multiplayerService.getTradesForCity(cityId);
  }

  // Market endpoints
  @Post('market/order')
  async createMarketOrder(@Body() createMarketOrderDto: CreateMarketOrderDto) {
    return this.multiplayerService.createMarketOrder(
      createMarketOrderDto.cityId,
      createMarketOrderDto.orderType,
      createMarketOrderDto.resourceType,
      createMarketOrderDto.amount,
      createMarketOrderDto.pricePerUnit,
    );
  }

  @Get('market/orders')
  async getMarketOrders(@Query('resourceType') resourceType?: ResourceType) {
    return this.multiplayerService.getMarketOrders(resourceType);
  }

  @Post('market/match')
  async matchOrders() {
    return this.multiplayerService.matchMarketOrders();
  }

  // Leaderboard
  @Get('leaderboard')
  async getLeaderboard(@Query('limit') limit?: number) {
    return this.multiplayerService.getLeaderboard(limit ? parseInt(limit.toString()) : 100);
  }
}
