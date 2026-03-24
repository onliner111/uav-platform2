import { IsOptional, IsString } from 'class-validator';

export class EscalateAlarmDto {
  @IsOptional()
  @IsString()
  assignee?: string;
}
