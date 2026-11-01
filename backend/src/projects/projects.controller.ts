import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';

import { AuthGuard } from '../users/guards/auth.guard';
import { OptionalAuthGuard } from '../users/guards/optional-auth.guard';

import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dtos/create-project.dto';
import { UpdateProjectDto } from './dtos/update-project.dto';
import { CreateCommentDto } from './dtos/create-comment.dto';

@UseGuards(OptionalAuthGuard)
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  private getUserId(request: Request): number {
    return (request.user as { sub: number }).sub;
  }

  @Get()
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('tech') tech?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
  ) {
    return this.projectsService.findAll({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      search,
      tech,
      sortBy,
      sortOrder,
    });
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.projectsService.findOne(id);
  }

  @Post()
  @UseGuards(AuthGuard)
  create(@Body() createProjectDto: CreateProjectDto, @Req() request: Request) {
    return this.projectsService.create(
      createProjectDto,
      this.getUserId(request),
    );
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProjectDto: UpdateProjectDto,
    @Req() request: Request,
  ) {
    return this.projectsService.update(
      id,
      updateProjectDto,
      this.getUserId(request),
    );
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  remove(@Param('id', ParseIntPipe) id: number, @Req() request: Request) {
    return this.projectsService.remove(id, this.getUserId(request));
  }

  @Post(':id/comments')
  @UseGuards(AuthGuard)
  addComment(
    @Param('id', ParseIntPipe) id: number,
    @Body() createCommentDto: CreateCommentDto,
    @Req() request: Request,
  ) {
    return this.projectsService.addComment(
      id,
      createCommentDto,
      this.getUserId(request),
    );
  }

  @Delete(':id/comments/:commentId')
  @UseGuards(AuthGuard)
  removeComment(
    @Param('id', ParseIntPipe) id: number,
    @Param('commentId', ParseIntPipe) commentId: number,
    @Req() request: Request,
  ) {
    return this.projectsService.removeComment(
      id,
      commentId,
      this.getUserId(request),
    );
  }
}
