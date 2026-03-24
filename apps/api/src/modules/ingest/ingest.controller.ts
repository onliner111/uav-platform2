import { Body, Controller, Post } from '@nestjs/common';
import { IngestAlgorithmResultDto, IngestHeartbeatDto, IngestTelemetryDto } from './dto/ingest.dto';
import { IngestService } from './ingest.service';

@Controller('ingest')
export class IngestController {
  constructor(private readonly ingestService: IngestService) {}

  @Post('heartbeat')
  ingestHeartbeat(@Body() dto: IngestHeartbeatDto) {
    return this.ingestService.ingestHeartbeat(dto);
  }

  @Post('telemetry')
  ingestTelemetry(@Body() dto: IngestTelemetryDto) {
    return this.ingestService.ingestTelemetry(dto);
  }

  @Post('algorithm-results')
  ingestAlgorithmResult(@Body() dto: IngestAlgorithmResultDto) {
    return this.ingestService.ingestAlgorithmResult(dto);
  }
}
