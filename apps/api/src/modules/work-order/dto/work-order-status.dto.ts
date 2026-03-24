import { IsIn } from 'class-validator';

export class UpdateWorkOrderStatusDto {
  @IsIn(['待处理', '处理中', '已完成'])
  status!: '待处理' | '处理中' | '已完成';
}
