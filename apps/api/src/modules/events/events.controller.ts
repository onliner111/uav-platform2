import { Controller, Get, Query } from '@nestjs/common';
import type { EventReplayTopic } from '@uav/shared';
import { EventsService } from './events.service';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get('replay')
  getReplay(@Query('topic') topic?: EventReplayTopic, @Query('entityId') entityId?: string, @Query('limit') limit?: string) {
    return this.eventsService.getReplay(topic, entityId, limit ? Number(limit) : undefined);
  }
}
