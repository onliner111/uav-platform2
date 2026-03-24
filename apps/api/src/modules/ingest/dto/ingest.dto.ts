import { IsBoolean, IsIn, IsNumber, IsOptional, IsString, Max, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class PositionDto {
  @IsNumber()
  longitude!: number;

  @IsNumber()
  latitude!: number;

  @IsNumber()
  altitude!: number;
}

export class IngestHeartbeatDto {
  @IsString()
  droneId!: string;

  @IsString()
  droneCode!: string;

  @IsString()
  timestamp!: string;

  @IsBoolean()
  online!: boolean;

  @IsOptional()
  @IsString()
  airport?: string;
}

export class IngestTelemetryDto {
  @IsString()
  droneId!: string;

  @IsString()
  droneCode!: string;

  @IsOptional()
  @IsString()
  taskId?: string;

  @IsString()
  timestamp!: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  battery!: number;

  @IsNumber()
  speed!: number;

  @IsNumber()
  heading!: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  signal!: number;

  @ValidateNested()
  @Type(() => PositionDto)
  position!: PositionDto;
}

export class IngestAlgorithmResultDto {
  @IsString()
  runId!: string;

  @IsString()
  algorithm!: string;

  @IsString()
  scenario!: string;

  @IsIn(['待执行', '运行中', '已完成'])
  status!: '待执行' | '运行中' | '已完成';

  @IsString()
  result!: string;

  @IsString()
  timestamp!: string;
}
