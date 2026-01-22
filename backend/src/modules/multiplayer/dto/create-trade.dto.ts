import { IsEnum, IsUUID, IsNumber, Min, IsOptional, IsString } from 'class-validator';
import { ResourceType } from '../entities/trade.entity';

export class CreateTradeDto {
  @IsUUID()
  fromCityId: string;

  @IsUUID()
  toCityId: string;

  @IsEnum(ResourceType)
  resourceType: ResourceType;

  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsNumber()
  @Min(0.01)
  price: number;

  @IsOptional()
  @IsString()
  message?: string;
}
