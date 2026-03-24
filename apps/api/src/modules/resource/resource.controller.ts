import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ResourceService } from './resource.service';
import { CreateAirportDto, UpdateAirportDto } from './dto/airport.dto';
import { CreateDroneDto, UpdateDroneDto } from './dto/drone.dto';
import { CreatePayloadDto, UpdatePayloadDto } from './dto/payload.dto';
import { CreatePilotDto, UpdatePilotDto } from './dto/pilot.dto';

@Controller('resources')
export class ResourceController {
  constructor(private readonly resourceService: ResourceService) {}

  @Get('overview')
  getOverview() {
    return this.resourceService.getOverview();
  }

  @Get('drones')
  getDrones() {
    return this.resourceService.getDrones();
  }

  @Post('drones')
  createDrone(@Body() dto: CreateDroneDto) {
    return this.resourceService.createDrone(dto);
  }

  @Patch('drones/:id')
  updateDrone(@Param('id') id: string, @Body() dto: UpdateDroneDto) {
    return this.resourceService.updateDrone(id, dto);
  }

  @Delete('drones/:id')
  removeDrone(@Param('id') id: string) {
    return this.resourceService.removeDrone(id);
  }

  @Get('airports')
  getAirports() {
    return this.resourceService.getAirports();
  }

  @Post('airports')
  createAirport(@Body() dto: CreateAirportDto) {
    return this.resourceService.createAirport(dto);
  }

  @Patch('airports/:id')
  updateAirport(@Param('id') id: string, @Body() dto: UpdateAirportDto) {
    return this.resourceService.updateAirport(id, dto);
  }

  @Delete('airports/:id')
  removeAirport(@Param('id') id: string) {
    return this.resourceService.removeAirport(id);
  }

  @Get('payloads')
  getPayloads() {
    return this.resourceService.getPayloads();
  }

  @Post('payloads')
  createPayload(@Body() dto: CreatePayloadDto) {
    return this.resourceService.createPayload(dto);
  }

  @Patch('payloads/:id')
  updatePayload(@Param('id') id: string, @Body() dto: UpdatePayloadDto) {
    return this.resourceService.updatePayload(id, dto);
  }

  @Delete('payloads/:id')
  removePayload(@Param('id') id: string) {
    return this.resourceService.removePayload(id);
  }

  @Get('pilots')
  getPilots() {
    return this.resourceService.getPilots();
  }

  @Post('pilots')
  createPilot(@Body() dto: CreatePilotDto) {
    return this.resourceService.createPilot(dto);
  }

  @Patch('pilots/:id')
  updatePilot(@Param('id') id: string, @Body() dto: UpdatePilotDto) {
    return this.resourceService.updatePilot(id, dto);
  }

  @Delete('pilots/:id')
  removePilot(@Param('id') id: string) {
    return this.resourceService.removePilot(id);
  }
}
