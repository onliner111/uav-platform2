import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { WorkOrderService } from './work-order.service';
import { UpdateWorkOrderStatusDto } from './dto/work-order-status.dto';

@Controller('work-orders')
export class WorkOrderController {
  constructor(private readonly workOrderService: WorkOrderService) {}

  @Get()
  getWorkOrders() {
    return this.workOrderService.getWorkOrders();
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateWorkOrderStatusDto) {
    return this.workOrderService.updateStatus(id, dto);
  }
}
