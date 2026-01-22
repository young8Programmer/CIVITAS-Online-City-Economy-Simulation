import { IsEnum, IsInt, Min, Max } from 'class-validator';
import { BuildingType } from '../entities/building.entity';

export class CreateBuildingDto {
  @IsEnum(BuildingType)
  type: BuildingType;

  @IsInt()
  @Min(1)
  @Max(10)
  level: number;

  @IsInt()
  @Min(0)
  x: number;

  @IsInt()
  @Min(0)
  y: number;

  @IsInt()
  @Min(1)
  @Max(5)
  width?: number;

  @IsInt()
  @Min(1)
  @Max(5)
  height?: number;
}
