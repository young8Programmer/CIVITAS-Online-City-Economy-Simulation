import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { CityService } from './city.service';
import { CreateCityDto } from './dto/create-city.dto';

@Controller('cities')
export class CityController {
  constructor(private readonly cityService: CityService) {}

  @Post()
  async create(@Body() createCityDto: CreateCityDto, @Query('userId') userId: string) {
    if (!userId) {
      throw new Error('userId is required');
    }
    return this.cityService.create(userId, createCityDto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.cityService.findOne(id);
  }

  @Get('user/:userId')
  async findByUserId(@Param('userId') userId: string) {
    return this.cityService.findByUserId(userId);
  }
}
