import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { RouteService } from './route.service';
import { CreateRouteDto, UpdateRouteDto } from './dto/route.dto';

@Controller('routes')
export class RouteController {
  constructor(private readonly routeService: RouteService) {}

  @Get()
  getRoutes() {
    return this.routeService.getRoutes();
  }

  @Post()
  createRoute(@Body() dto: CreateRouteDto) {
    return this.routeService.createRoute(dto);
  }

  @Patch(':id')
  updateRoute(@Param('id') id: string, @Body() dto: UpdateRouteDto) {
    return this.routeService.updateRoute(id, dto);
  }

  @Delete(':id')
  removeRoute(@Param('id') id: string) {
    return this.routeService.removeRoute(id);
  }
}
