import { Type } from 'class-transformer';
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateWorkflowTemplateDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  steps!: number;

  @IsString()
  @IsNotEmpty()
  timeout!: string;
}

export class UpdateWorkflowTemplateDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  steps?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  timeout?: string;
}

export class CreateWorkflowRuleDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  target!: string;

  @IsBoolean()
  enabled!: boolean;
}

export class UpdateWorkflowRuleDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  target?: string;

  @IsOptional()
  @IsBoolean()
  enabled?: boolean;
}

export class CreateEventLevelDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  severity!: number;

  @IsString()
  @IsNotEmpty()
  timeout!: string;
}

export class UpdateEventLevelDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  severity?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  timeout?: string;
}
