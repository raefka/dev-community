import { Test } from '@nestjs/testing';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

import { ProjectsService } from './projects.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ProjectsService', () => {
  let service: ProjectsService;
  let prisma: {
    project: {
      findFirst: jest.Mock;
      findUnique: jest.Mock;
      findMany: jest.Mock;
      count: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
    projectComment: {
      findUnique: jest.Mock;
      create: jest.Mock;
      delete: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      project: {
        findFirst: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      projectComment: {
        findUnique: jest.fn(),
        create: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module = await Test.createTestingModule({
      providers: [
        ProjectsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get(ProjectsService);
  });

  describe('create', () => {
    it('uses the authenticated user id and cleans list fields', async () => {
      prisma.project.findFirst.mockResolvedValue(null);
      prisma.project.create.mockResolvedValue({ id: 1 });

      await service.create(
        {
          title: '  Portfolio  ',
          description: '  A dev portfolio  ',
          repoUrl: 'https://github.com/alex/portfolio',
          technologies: ['React', ' React ', ''],
          features: ['Auth', ' '],
        },
        7,
      );

      expect(prisma.project.create).toHaveBeenCalledWith(
        expect.objectContaining({
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          data: expect.objectContaining({
            title: 'Portfolio',
            description: 'A dev portfolio',
            userId: 7,
            technologies: ['React'],
            features: ['Auth'],
          }),
        }),
      );
    });

    it('rejects a repository already submitted by the same user', async () => {
      prisma.project.findFirst.mockResolvedValue({ id: 3 });

      await expect(
        service.create(
          {
            title: 'Portfolio',
            repoUrl: 'https://github.com/alex/portfolio',
            technologies: [],
            features: [],
          },
          7,
        ),
      ).rejects.toThrow(ConflictException);

      expect(prisma.project.create).not.toHaveBeenCalled();
    });
  });

  describe('ownership', () => {
    it('forbids updating a project owned by someone else', async () => {
      prisma.project.findUnique.mockResolvedValue({ id: 1, userId: 2 });

      await expect(service.update(1, { title: 'Hacked' }, 99)).rejects.toThrow(
        ForbiddenException,
      );

      expect(prisma.project.update).not.toHaveBeenCalled();
    });

    it('forbids deleting a project owned by someone else', async () => {
      prisma.project.findUnique.mockResolvedValue({ id: 1, userId: 2 });

      await expect(service.remove(1, 99)).rejects.toThrow(ForbiddenException);

      expect(prisma.project.delete).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('clears optional fields when null is sent', async () => {
      prisma.project.findUnique.mockResolvedValue({ id: 1, userId: 7 });
      prisma.project.update.mockResolvedValue({ id: 1 });

      await service.update(
        1,
        {
          description: null as unknown as string,
          demoUrl: null as unknown as string,
          image: null as unknown as string,
        },
        7,
      );

      expect(prisma.project.update).toHaveBeenCalledWith(
        expect.objectContaining({
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          data: expect.objectContaining({
            description: null,
            demoUrl: null,
            image: null,
          }),
        }),
      );
    });
  });

  describe('comments', () => {
    it('rejects a comment on a missing project', async () => {
      prisma.project.findUnique.mockResolvedValue(null);

      await expect(
        service.addComment(42, { content: 'Nice work' }, 1),
      ).rejects.toThrow(NotFoundException);

      expect(prisma.projectComment.create).not.toHaveBeenCalled();
    });

    it('creates a trimmed comment for the authenticated user', async () => {
      prisma.project.findUnique.mockResolvedValue({ id: 42 });
      prisma.projectComment.create.mockResolvedValue({ id: 5 });

      await service.addComment(42, { content: '  Nice work  ' }, 1);

      expect(prisma.projectComment.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { content: 'Nice work', projectId: 42, userId: 1 },
        }),
      );
    });

    it('forbids deleting another user comment', async () => {
      prisma.projectComment.findUnique.mockResolvedValue({
        id: 5,
        projectId: 42,
        userId: 2,
      });

      await expect(service.removeComment(42, 5, 1)).rejects.toThrow(
        ForbiddenException,
      );

      expect(prisma.projectComment.delete).not.toHaveBeenCalled();
    });

    it('allows the author to delete their own comment', async () => {
      prisma.projectComment.findUnique.mockResolvedValue({
        id: 5,
        projectId: 42,
        userId: 1,
      });
      prisma.projectComment.delete.mockResolvedValue({ id: 5 });

      await expect(service.removeComment(42, 5, 1)).resolves.toEqual({
        success: true,
      });
    });
  });

  describe('findAll', () => {
    it('returns paginated projects with metadata', async () => {
      prisma.project.findMany.mockResolvedValue([{ id: 1 }]);
      prisma.project.count.mockResolvedValue(1);

      const result = await service.findAll({
        page: 1,
        limit: 12,
        search: 'portfolio',
        tech: 'React',
      });

      expect(result.meta).toEqual({
        total: 1,
        page: 1,
        limit: 12,
        totalPages: 1,
      });
      expect(prisma.project.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          where: expect.objectContaining({
            technologies: { has: 'React' },
          }),
        }),
      );
    });
  });
});
