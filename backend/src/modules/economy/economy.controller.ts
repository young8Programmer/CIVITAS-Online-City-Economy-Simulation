import { Controller, Get, Param, Query } from '@nestjs/common';
import { EconomyService } from './economy.service';

@Controller('economy')
export class EconomyController {
  constructor(private readonly economyService: EconomyService) {}

  @Get('city/:cityId/balance')
  async getBalance(@Param('cityId') cityId: string) {
    return this.economyService.getCityBalance(cityId);
  }

  @Get('city/:cityId/transactions')
  async getTransactions(@Param('cityId') cityId: string, @Query('limit') limit?: number) {
    return this.economyService.getTransactionHistory(cityId, limit ? parseInt(limit.toString()) : 50);
  }
}
