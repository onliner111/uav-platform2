import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateDroneDto {
  @IsString()
  @IsNotEmpty()
  code!: string;

  @IsString()
  @IsNotEmpty()
  model!: string;

  @IsString()
  @IsNotEmpty()
  airport!: string;

  @IsIn(['online', 'maintenance', 'offline'])
  status!: 'online' | 'maintenance' | 'offline';
}

export class UpdateDroneDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  code?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  model?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  airport?: string;

  @IsOptional()
  @IsIn(['online', 'maintenance', 'offline'])
  status?: 'online' | 'maintenance' | 'offline';
}
