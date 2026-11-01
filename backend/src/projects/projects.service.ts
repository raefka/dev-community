import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

import { CreateProjectDto } from './dtos/create-project.dto';
import { UpdateProjectDto } from './dtos/update-project.dto';
import { CreateCommentDto } from './dtos/create-comment.dto';

const publicUserSelect = {
  id: true,
  name: true,
  image: true,
  githubLink: true,
} as const;

const projectInclude = {
  user: { select: publicUserSelect },
  _count: { select: { comments: true } },
} as const;

const ALLOWED_SORT_FIELDS = ['createdAt', 'updatedAt', 'title'] as const;

type SortField = (typeof ALLOWED_SORT_FIELDS)[number];

function cleanList(values: string[]): string[] {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: string }).code === 'P2002'
  );
}

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createProjectDto: CreateProjectDto, userId: number) {
    const title = createProjectDto.title.trim();
    if (!title) {
      throw new BadRequestException('Title is required');
    }

    const repoUrl = createProjectDto.repoUrl.trim();

    const existing = await this.prisma.project.findFirst({
      where: { userId, repoUrl },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictException('You have already submitted this repository');
    }

    try {
      return await this.prisma.project.create({
        data: {
          title,
          description: createProjectDto.description?.trim() || null,
          repoUrl,
          demoUrl: createProjectDto.demoUrl?.trim() || null,
          image: createProjectDto.image?.trim() || null,
          technologies: cleanList(createProjectDto.technologies ?? []),
          features: cleanList(createProjectDto.features ?? []),
          userId,
        },
        include: projectInclude,
      });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new ConflictException(
          'You have already submitted this repository',
        );
      }
      throw error;
    }
  }

  async findAll(query: {
    page?: number;
    limit?: number;
    search?: string;
    tech?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 12));
    const skip = (page - 1) * limit;

    const where: Prisma.ProjectWhereInput = {};

    if (query.search?.trim()) {
      const search = query.search.trim();
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (query.tech?.trim()) {
      where.technologies = { has: query.tech.trim() };
    }

    const sortBy: SortField = ALLOWED_SORT_FIELDS.includes(
      query.sortBy as SortField,
    )
      ? (query.sortBy as SortField)
      : 'createdAt';

    const sortOrder: 'asc' | 'desc' =
      query.sortOrder === 'asc' ? 'asc' : 'desc';

    const orderBy = {
      [sortBy]: sortOrder,
    } as Prisma.ProjectOrderByWithRelationInput;

    const [data, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: projectInclude,
      }),
      this.prisma.project.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        user: { select: publicUserSelect },
        _count: { select: { comments: true } },
        comments: {
          orderBy: { createdAt: 'desc' },
          take: 50,
          include: { user: { select: publicUserSelect } },
        },
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }

  async update(id: number, updateProjectDto: UpdateProjectDto, userId: number) {
    await this.assertOwner(id, userId);

    const data: Prisma.ProjectUpdateInput = {};

    if (updateProjectDto.title !== undefined) {
      const title = updateProjectDto.title?.trim() || '';
      if (!title) {
        throw new BadRequestException('Title is required');
      }
      data.title = title;
    }

    if (updateProjectDto.description !== undefined) {
      data.description = updateProjectDto.description?.trim() || null;
    }

    if (updateProjectDto.repoUrl !== undefined) {
      const repoUrl = updateProjectDto.repoUrl?.trim() || '';
      if (!repoUrl) {
        throw new BadRequestException('Repository URL is required');
      }
      data.repoUrl = repoUrl;
    }

    if (updateProjectDto.demoUrl !== undefined) {
      data.demoUrl = updateProjectDto.demoUrl?.trim() || null;
    }

    if (updateProjectDto.image !== undefined) {
      data.image = updateProjectDto.image?.trim() || null;
    }

    if (updateProjectDto.technologies !== undefined) {
      data.technologies = cleanList(updateProjectDto.technologies ?? []);
    }

    if (updateProjectDto.features !== undefined) {
      data.features = cleanList(updateProjectDto.features ?? []);
    }

    try {
      return await this.prisma.project.update({
        where: { id },
        data,
        include: projectInclude,
      });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new ConflictException(
          'You have already submitted this repository',
        );
      }
      throw error;
    }
  }

  async remove(id: number, userId: number) {
    await this.assertOwner(id, userId);

    return this.prisma.project.delete({ where: { id } });
  }

  async addComment(
    projectId: number,
    createCommentDto: CreateCommentDto,
    userId: number,
  ) {
    const content = createCommentDto.content.trim();
    if (!content) {
      throw new BadRequestException('Comment cannot be empty');
    }

    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return this.prisma.projectComment.create({
      data: { content, projectId, userId },
      include: { user: { select: publicUserSelect } },
    });
  }

  async removeComment(projectId: number, commentId: number, userId: number) {
    const comment = await this.prisma.projectComment.findUnique({
      where: { id: commentId },
      select: { id: true, projectId: true, userId: true },
    });

    if (!comment || comment.projectId !== projectId) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== userId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    await this.prisma.projectComment.delete({ where: { id: commentId } });

    return { success: true };
  }

  private async assertOwner(id: number, userId: number) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    if (project.userId !== userId) {
      throw new ForbiddenException('You can only manage your own projects');
    }

    return project;
  }
}
