import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { FlightTaskService } from './flight-task.service';
import { CreateFlightTaskDto, UpdateFlightTaskDto, UpdateFlightTaskStatusDto } from './dto/flight-task.dto';

@Controller('flight-tasks')
export class FlightTaskController {
  constructor(private readonly flightTaskService: FlightTaskService) {}

  @Get('overview')
  getOverview() {
    return this.flightTaskService.getOverview();
  }

  @Get()
  getTasks() {
    return this.flightTaskService.getTasks();
  }

  @Post()
  createTask(@Body() dto: CreateFlightTaskDto) {
    return this.flightTaskService.createTask(dto);
  }

  @Patch(':id')
  updateTask(@Param('id') id: string, @Body() dto: UpdateFlightTaskDto) {
    return this.flightTaskService.updateTask(id, dto);
  }

  @Patch(':id/status')
  updateTaskStatus(@Param('id') id: string, @Body() dto: UpdateFlightTaskStatusDto) {
    return this.flightTaskService.updateTaskStatus(id, dto);
  }

  @Delete(':id')
  removeTask(@Param('id') id: string) {
    return this.flightTaskService.removeTask(id);
  }

  @Get('records')
  getRecords() {
    return this.flightTaskService.getRecords();
  }

  @Get('media')
  getMedia() {
    return this.flightTaskService.getMedia();
  }
}
