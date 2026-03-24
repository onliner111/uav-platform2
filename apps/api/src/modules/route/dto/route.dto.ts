import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateRouteDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsIn(['点状', '面状', '环状'])
  shape!: '点状' | '面状' | '环状';

  @IsInt()
  @Min(1)
  waypoints!: number;
}

export class UpdateRouteDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsIn(['点状', '面状', '环状'])
  shape?: '点状' | '面状' | '环状';

  @IsOptional()
  @IsInt()
  @Min(1)
  waypoints?: number;
}
