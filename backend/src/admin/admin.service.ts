import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Role } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

const adminUserSelect = {
  id: true,
  email: true,
  name: true,
  image: true,
  city: true,
  role: true,
  googleId: true,
  telegramId: true,
  createdAt: true,
  _count: {
    select: {
      projects: true,
      Events: true,
      Bookings: true,
      messages: true,
      cvs: true,
    },
  },
} as const;

const adminProjectSelect = {
  id: true,
  title: true,
  repoUrl: true,
  image: true,
  userId: true,
  createdAt: true,
  user: { select: { id: true, name: true, email: true, image: true } },
  _count: { select: { comments: true } },
} as const;

const adminEventSelect = {
  id: true,
  title: true,
  location: true,
  startTime: true,
  endTime: true,
  isOnline: true,
  nbrOfParticipants: true,
  userId: true,
  createdAt: true,
  user: { select: { id: true, name: true, email: true, image: true } },
  _count: { select: { Bookings: true } },
} as const;

type DateBucket = {
  date: string;
  users: number;
  projects: number;
  events: number;
};

function dayKey(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function clampPagination(page?: number, limit?: number) {
  const safePage = Math.max(1, page ?? 1);
  const safeLimit = Math.min(100, Math.max(1, limit ?? 20));
  return { page: safePage, limit: safeLimit, skip: (safePage - 1) * safeLimit };
}

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const now = new Date();

    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);

    const sevenDaysAgo = new Date(todayStart);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      totalUsers,
      totalAdmins,
      totalProjects,
      totalComments,
      totalEvents,
      upcomingEvents,
      totalBookings,
      confirmedBookings,
      totalChannels,
      totalMessages,
      totalCvs,
      totalAnalyses,
      totalNotifications,
      unreadNotifications,
      newUsers7d,
      newUsers30d,
      newProjects30d,
      newEvents30d,
    ] = await this.prisma.$transaction([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: Role.ADMIN } }),
      this.prisma.project.count(),
      this.prisma.projectComment.count(),
      this.prisma.events.count(),
      this.prisma.events.count({ where: { startTime: { gte: now } } }),
      this.prisma.booking.count(),
      this.prisma.booking.count({ where: { status: 'CONFIRMED' } }),
      this.prisma.channel.count(),
      this.prisma.message.count(),
      this.prisma.cv.count(),
      this.prisma.cvAnalysis.count(),
      this.prisma.notification.count(),
      this.prisma.notification.count({ where: { read: false } }),
      this.prisma.user.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
      this.prisma.user.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
      this.prisma.project.count({
        where: { createdAt: { gte: thirtyDaysAgo } },
      }),
      this.prisma.events.count({
        where: { createdAt: { gte: thirtyDaysAgo } },
      }),
    ]);

    const [
      growthUsers,
      growthProjects,
      growthEvents,
      projects,
      recentUsers,
      recentProjects,
      recentEvents,
      recentBookings,
    ] = await Promise.all([
      this.prisma.user.findMany({
        where: { createdAt: { gte: sevenDaysAgo } },
        select: { createdAt: true },
      }),
      this.prisma.project.findMany({
        where: { createdAt: { gte: sevenDaysAgo } },
        select: { createdAt: true },
      }),
      this.prisma.events.findMany({
        where: { createdAt: { gte: sevenDaysAgo } },
        select: { createdAt: true },
      }),
      this.prisma.project.findMany({ select: { technologies: true } }),
      this.prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        take: 6,
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
          createdAt: true,
        },
      }),
      this.prisma.project.findMany({
        orderBy: { createdAt: 'desc' },
        take: 6,
        select: adminProjectSelect,
      }),
      this.prisma.events.findMany({
        orderBy: { startTime: 'desc' },
        take: 6,
        select: adminEventSelect,
      }),
      this.prisma.booking.findMany({
        orderBy: { createdAt: 'desc' },
        take: 6,
        select: {
          id: true,
          status: true,
          createdAt: true,
          user: { select: { id: true, name: true, email: true } },
          event: { select: { id: true, title: true } },
        },
      }),
    ]);

    const growthMap = new Map<string, DateBucket>();
    const growth: DateBucket[] = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(todayStart);
      date.setDate(date.getDate() - (6 - index));
      const bucket: DateBucket = {
        date: dayKey(date),
        users: 0,
        projects: 0,
        events: 0,
      };
      growthMap.set(bucket.date, bucket);
      return bucket;
    });

    const increment = (
      rows: { createdAt: Date }[],
      field: 'users' | 'projects' | 'events',
    ) => {
      for (const row of rows) {
        const bucket = growthMap.get(dayKey(row.createdAt));
        if (bucket) bucket[field] += 1;
      }
    };

    increment(growthUsers, 'users');
    increment(growthProjects, 'projects');
    increment(growthEvents, 'events');

    const technologyCounts = new Map<string, number>();
    for (const project of projects) {
      for (const technology of project.technologies) {
        technologyCounts.set(
          technology,
          (technologyCounts.get(technology) ?? 0) + 1,
        );
      }
    }

    const topTechnologies = [...technologyCounts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 8)
      .map(([name, count]) => ({ name, count }));

    return {
      totals: {
        users: totalUsers,
        admins: totalAdmins,
        projects: totalProjects,
        comments: totalComments,
        events: totalEvents,
        upcomingEvents,
        bookings: totalBookings,
        confirmedBookings,
        channels: totalChannels,
        messages: totalMessages,
        cvs: totalCvs,
        analyses: totalAnalyses,
        notifications: totalNotifications,
        unreadNotifications,
      },
      new: {
        users7d: newUsers7d,
        users30d: newUsers30d,
        projects30d: newProjects30d,
        events30d: newEvents30d,
      },
      growth,
      topTechnologies,
      recent: {
        users: recentUsers,
        projects: recentProjects,
        events: recentEvents,
        bookings: recentBookings,
      },
    };
  }

  async findAllUsers(query: {
    page?: number;
    limit?: number;
    search?: string;
    role?: Role;
  }) {
    const { page, limit, skip } = clampPagination(query.page, query.limit);

    const where: Prisma.UserWhereInput = {};

    if (query.search?.trim()) {
      const search = query.search.trim();
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (query.role) {
      where.role = query.role;
    }

    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: adminUserSelect,
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async updateUserRole(id: number, role: Role, currentAdminId: number) {
    if (id === currentAdminId && role !== Role.ADMIN) {
      throw new BadRequestException('You cannot remove your own admin access');
    }

    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.user.update({
      where: { id },
      data: { role },
      select: adminUserSelect,
    });
  }

  async removeUser(id: number, currentAdminId: number) {
    if (id === currentAdminId) {
      throw new BadRequestException('You cannot delete your own account');
    }

    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.prisma.user.delete({ where: { id } });

    return { success: true };
  }

  async findAllProjects(query: {
    page?: number;
    limit?: number;
    search?: string;
  }) {
    const { page, limit, skip } = clampPagination(query.page, query.limit);

    const where: Prisma.ProjectWhereInput = {};

    if (query.search?.trim()) {
      const search = query.search.trim();
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: adminProjectSelect,
      }),
      this.prisma.project.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async removeProject(id: number) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    await this.prisma.project.delete({ where: { id } });

    return { success: true };
  }

  async findAllEvents(query: {
    page?: number;
    limit?: number;
    search?: string;
  }) {
    const { page, limit, skip } = clampPagination(query.page, query.limit);

    const where: Prisma.EventsWhereInput = {};

    if (query.search?.trim()) {
      const search = query.search.trim();
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { location: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.events.findMany({
        where,
        orderBy: { startTime: 'desc' },
        skip,
        take: limit,
        select: adminEventSelect,
      }),
      this.prisma.events.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async removeEvent(id: number) {
    const event = await this.prisma.events.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    await this.prisma.events.delete({ where: { id } });

    return { success: true };
  }
}
