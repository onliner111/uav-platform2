import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { WorkflowService } from './workflow.service';
import {
  CreateEventLevelDto,
  CreateWorkflowRuleDto,
  CreateWorkflowTemplateDto,
  UpdateEventLevelDto,
  UpdateWorkflowRuleDto,
  UpdateWorkflowTemplateDto,
} from './dto/workflow.dto';

@Controller('workflow')
export class WorkflowController {
  constructor(private readonly workflowService: WorkflowService) {}

  @Get('overview')
  getOverview() {
    return this.workflowService.getOverview();
  }

  @Get('templates')
  getTemplates() {
    return this.workflowService.getTemplates();
  }

  @Post('templates')
  createTemplate(@Body() dto: CreateWorkflowTemplateDto) {
    return this.workflowService.createTemplate(dto);
  }

  @Patch('templates/:id')
  updateTemplate(@Param('id') id: string, @Body() dto: UpdateWorkflowTemplateDto) {
    return this.workflowService.updateTemplate(id, dto);
  }

  @Delete('templates/:id')
  removeTemplate(@Param('id') id: string) {
    return this.workflowService.removeTemplate(id);
  }

  @Get('rules')
  getRules() {
    return this.workflowService.getRules();
  }

  @Post('rules')
  createRule(@Body() dto: CreateWorkflowRuleDto) {
    return this.workflowService.createRule(dto);
  }

  @Patch('rules/:id')
  updateRule(@Param('id') id: string, @Body() dto: UpdateWorkflowRuleDto) {
    return this.workflowService.updateRule(id, dto);
  }

  @Delete('rules/:id')
  removeRule(@Param('id') id: string) {
    return this.workflowService.removeRule(id);
  }

  @Get('event-levels')
  getEventLevels() {
    return this.workflowService.getEventLevels();
  }

  @Post('event-levels')
  createEventLevel(@Body() dto: CreateEventLevelDto) {
    return this.workflowService.createEventLevel(dto);
  }

  @Patch('event-levels/:id')
  updateEventLevel(@Param('id') id: string, @Body() dto: UpdateEventLevelDto) {
    return this.workflowService.updateEventLevel(id, dto);
  }

  @Delete('event-levels/:id')
  removeEventLevel(@Param('id') id: string) {
    return this.workflowService.removeEventLevel(id);
  }
}
