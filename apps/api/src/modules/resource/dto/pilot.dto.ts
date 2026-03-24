import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreatePilotDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  level!: string;

  @IsIn(['on-duty', 'training', 'offline'])
  status!: 'on-duty' | 'training' | 'offline';
}

export class UpdatePilotDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  level?: string;

  @IsOptional()
  @IsIn(['on-duty', 'training', 'offline'])
  status?: 'on-duty' | 'training' | 'offline';
}
