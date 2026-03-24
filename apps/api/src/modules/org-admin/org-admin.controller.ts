import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { OrgAdminService } from './org-admin.service';
import { CreateDepartmentDto, UpdateDepartmentDto } from './dto/department.dto';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';

@Controller('org-admin')
export class OrgAdminController {
  constructor(private readonly orgAdminService: OrgAdminService) {}

  @Get('departments')
  getDepartments() {
    return this.orgAdminService.getDepartments();
  }

  @Post('departments')
  createDepartment(@Body() dto: CreateDepartmentDto) {
    return this.orgAdminService.createDepartment(dto);
  }

  @Patch('departments/:id')
  updateDepartment(@Param('id') id: string, @Body() dto: UpdateDepartmentDto) {
    return this.orgAdminService.updateDepartment(id, dto);
  }

  @Delete('departments/:id')
  removeDepartment(@Param('id') id: string) {
    return this.orgAdminService.removeDepartment(id);
  }

  @Get('users')
  getUsers() {
    return this.orgAdminService.getUsers();
  }

  @Post('users')
  createUser(@Body() dto: CreateUserDto) {
    return this.orgAdminService.createUser(dto);
  }

  @Patch('users/:id')
  updateUser(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.orgAdminService.updateUser(id, dto);
  }

  @Delete('users/:id')
  removeUser(@Param('id') id: string) {
    return this.orgAdminService.removeUser(id);
  }

  @Get('posts')
  getPosts() {
    return this.orgAdminService.getPosts();
  }

  @Get('user-groups')
  getUserGroups() {
    return this.orgAdminService.getUserGroups();
  }

  @Get('dictionaries')
  getDictionaries() {
    return this.orgAdminService.getDictionaries();
  }

  @Get('configs')
  getConfigs() {
    return this.orgAdminService.getConfigs();
  }
}
