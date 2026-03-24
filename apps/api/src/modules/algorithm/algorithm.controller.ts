import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { AlgorithmService } from './algorithm.service';
import {
  CreateAlgorithmDto,
  CreateAlgorithmRunDto,
  UpdateAlgorithmDto,
  UpdateAlgorithmRunDto,
  UpdateAlgorithmRunStatusDto,
} from './dto/algorithm.dto';

@Controller('algorithms')
export class AlgorithmController {
  constructor(private readonly algorithmService: AlgorithmService) {}

  @Get('overview')
  getOverview() {
    return this.algorithmService.getOverview();
  }

  @Get()
  getAlgorithms() {
    return this.algorithmService.getAlgorithms();
  }

  @Post()
  createAlgorithm(@Body() dto: CreateAlgorithmDto) {
    return this.algorithmService.createAlgorithm(dto);
  }

  @Patch(':id')
  updateAlgorithm(@Param('id') id: string, @Body() dto: UpdateAlgorithmDto) {
    return this.algorithmService.updateAlgorithm(id, dto);
  }

  @Delete(':id')
  removeAlgorithm(@Param('id') id: string) {
    return this.algorithmService.removeAlgorithm(id);
  }

  @Get('runs')
  getRuns() {
    return this.algorithmService.getRuns();
  }

  @Post('runs')
  createRun(@Body() dto: CreateAlgorithmRunDto) {
    return this.algorithmService.createRun(dto);
  }

  @Patch('runs/:id')
  updateRun(@Param('id') id: string, @Body() dto: UpdateAlgorithmRunDto) {
    return this.algorithmService.updateRun(id, dto);
  }

  @Patch('runs/:id/status')
  updateRunStatus(@Param('id') id: string, @Body() dto: UpdateAlgorithmRunStatusDto) {
    return this.algorithmService.updateRunStatus(id, dto);
  }

  @Delete('runs/:id')
  removeRun(@Param('id') id: string) {
    return this.algorithmService.removeRun(id);
  }
}
