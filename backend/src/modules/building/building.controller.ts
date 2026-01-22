import { Controller, Get, Post, Delete, Body, Param, Query } from '@nestjs/common';
import { BuildingService } from './building.service';
import { CreateBuildingDto } from './dto/create-building.dto';

@Controller('buildings')
export class BuildingController {
  constructor(private readonly buildingService: BuildingService) {}

  @Post()
  async create(@Body() createBuildingDto: CreateBuildingDto, @Query('cityId') cityId: string) {
    if (!cityId) {
      throw new Error('cityId is required');
    }
    return this.buildingService.create(cityId, createBuildingDto);
  }

  @Get('city/:cityId')
  async findAllByCity(@Param('cityId') cityId: string) {
    return this.buildingService.findAllByCity(cityId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.buildingService.findOne(id);
  }

  @Post(':id/upgrade')
  async upgrade(@Param('id') id: string) {
    return this.buildingService.upgrade(id);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.buildingService.remove(id);
  }
}
