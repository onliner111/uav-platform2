import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CreateMediaAssetDto } from './dto/media.dto';
import { MediaService } from './media.service';

@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Get('assets')
  getAssets(@Query('droneId') droneId?: string, @Query('taskId') taskId?: string) {
    return this.mediaService.getAssets(droneId, taskId);
  }

  @Post('assets')
  createAsset(@Body() dto: CreateMediaAssetDto) {
    return this.mediaService.createAsset(dto);
  }
}
