import { IsString, IsOptional, IsInt, Min, Max } from 'class-validator';

export class CreateCityDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsInt()
  @Min(10)
  @Max(50)
  width?: number;

  @IsOptional()
  @IsInt()
  @Min(10)
  @Max(50)
  height?: number;
}
