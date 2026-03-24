import { IsIn, IsOptional, IsString } from 'class-validator';

export class CreateMediaAssetDto {
  @IsString()
  droneId!: string;

  @IsOptional()
  @IsString()
  taskId?: string;

  @IsOptional()
  @IsString()
  alarmId?: string;

  @IsIn(['image', 'video'])
  type!: 'image' | 'video';

  @IsString()
  bucket!: string;

  @IsString()
  objectKey!: string;

  @IsString()
  url!: string;

  @IsString()
  capturedAt!: string;

  @IsOptional()
  @IsIn(['indexed', 'processing', 'archived'])
  status?: 'indexed' | 'processing' | 'archived';
}
