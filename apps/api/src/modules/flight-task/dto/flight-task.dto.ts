import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateFlightTaskDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  route!: string;

  @IsIn(['pending', 'running', 'completed'])
  status!: 'pending' | 'running' | 'completed';
}

export class UpdateFlightTaskDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  route?: string;

  @IsOptional()
  @IsIn(['pending', 'running', 'completed'])
  status?: 'pending' | 'running' | 'completed';
}

export class UpdateFlightTaskStatusDto {
  @IsIn(['pending', 'running', 'completed'])
  status!: 'pending' | 'running' | 'completed';
}
