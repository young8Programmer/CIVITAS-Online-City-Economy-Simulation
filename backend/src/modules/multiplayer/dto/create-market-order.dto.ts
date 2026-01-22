import { IsEnum, IsUUID, IsNumber, Min } from 'class-validator';
import { MarketOrderType, ResourceType } from '../entities/global-market.entity';

export class CreateMarketOrderDto {
  @IsUUID()
  cityId: string;

  @IsEnum(MarketOrderType)
  orderType: MarketOrderType;

  @IsEnum(ResourceType)
  resourceType: ResourceType;

  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsNumber()
  @Min(0.01)
  pricePerUnit: number;
}
