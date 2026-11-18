import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { Role } from '@prisma/client';

import { AuthGuard } from '../users/guards/auth.guard';
import { AdminGuard } from '../users/guards/admin.guard';

import { AdminService } from './admin.service';
import { UpdateRoleDto } from './dtos/update-role.dto';

@UseGuards(AuthGuard, AdminGuard)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  private getUserId(request: Request): number {
    return (request.user as { sub: number }).sub;
  }

  @Get('stats')
  getStats() {
    return this.adminService.getStats();
  }

  @Get('users')
  getUsers(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('role') role?: string,
  ) {
    return this.adminService.findAllUsers({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      search,
      role: role === Role.ADMIN || role === Role.USER ? role : undefined,
    });
  }

  @Patch('users/:id/role')
  updateUserRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRoleDto,
    @Req() request: Request,
  ) {
    return this.adminService.updateUserRole(
      id,
      dto.role,
      this.getUserId(request),
    );
  }

  @Delete('users/:id')
  removeUser(@Param('id', ParseIntPipe) id: number, @Req() request: Request) {
    return this.adminService.removeUser(id, this.getUserId(request));
  }

  @Get('projects')
  getProjects(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    return this.adminService.findAllProjects({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      search,
    });
  }

  @Delete('projects/:id')
  removeProject(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.removeProject(id);
  }

  @Get('events')
  getEvents(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    return this.adminService.findAllEvents({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      search,
    });
  }

  @Delete('events/:id')
  removeEvent(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.removeEvent(id);
  }
}
