import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateAlgorithmDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  version!: string;

  @IsIn(['已发布', '测试中', '停用'])
  status!: '已发布' | '测试中' | '停用';
}

export class UpdateAlgorithmDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  version?: string;

  @IsOptional()
  @IsIn(['已发布', '测试中', '停用'])
  status?: '已发布' | '测试中' | '停用';
}

export class CreateAlgorithmRunDto {
  @IsString()
  @IsNotEmpty()
  scenario!: string;

  @IsString()
  @IsNotEmpty()
  algorithm!: string;

  @IsIn(['待执行', '运行中', '已完成'])
  status!: '待执行' | '运行中' | '已完成';
}

export class UpdateAlgorithmRunDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  scenario?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  algorithm?: string;

  @IsOptional()
  @IsIn(['待执行', '运行中', '已完成'])
  status?: '待执行' | '运行中' | '已完成';
}

export class UpdateAlgorithmRunStatusDto {
  @IsIn(['待执行', '运行中', '已完成'])
  status!: '待执行' | '运行中' | '已完成';
}
