  import {
    Injectable,
    NotFoundException,
  } from '@nestjs/common';

  import { PrismaService } from '../prisma/prisma.service';

  import { CreateEventDto } from './dtos/create-event.dto';
  import { UpdateEventDto } from './dtos/update-event.dto';
  import { NotificationsService } from '../notifications/notifications.service';
  import { NotificationsGateway } from '../notifications/notifications.gateway';

  @Injectable()
  export class EventsService {
    constructor(
      private prisma: PrismaService,
      private readonly notificationsService: NotificationsService,
      private readonly notificationsGateway: NotificationsGateway,
    ) {}

    async create(createEventDto: CreateEventDto) {
      const event = await this.prisma.events.create({
        data: {
          title: createEventDto.title,
          description: createEventDto.description,
          organization: createEventDto.organization,
          gains: createEventDto.gains,
          tags: createEventDto.tags,
          speakers: createEventDto.speakers,
          startTime: createEventDto.startTime,
          endTime: createEventDto.endTime,
          location: createEventDto.location,
          url: createEventDto.url,
          price: createEventDto.price,
          isOnline: createEventDto.isOnline,
          nbrOfParticipants: createEventDto.nbrOfParticipants,
          userId: createEventDto.userId,
        },
      });

      const notification = await this.notificationsService.create({
        userId: event.userId,
        type: 'EVENT_CREATED',
        title: 'Event Created',
        message: `Your event "${event.title}" has been created successfully.`,
        data: { eventId: event.id },
      });

      await this.notificationsGateway.sendNotification(event.userId, notification);

      return event;
    }

    async findAll(query: {
      page?: number;
      limit?: number;
      search?: string;
      startDate?: string;
      endDate?: string;
      isOnline?: string;
      location?: string;
      sortBy?: string;
      sortOrder?: 'asc' | 'desc';
    }) {
      const page = Math.max(1, query.page ?? 1);
      const limit = Math.min(100, Math.max(1, query.limit ?? 12));
      const skip = (page - 1) * limit;

      const where: any = {};

      if (query.search) {
        where.OR = [
          { title: { contains: query.search, mode: 'insensitive' } },
          { description: { contains: query.search, mode: 'insensitive' } },
          { location: { contains: query.search, mode: 'insensitive' } },
        ];
      }

      if (query.startDate) {
        where.startTime = { ...where.startTime, gte: new Date(query.startDate) };
      }

      if (query.endDate) {
        where.endTime = { ...where.endTime, lte: new Date(query.endDate) };
      }

      if (query.isOnline !== undefined && query.isOnline !== '') {
        where.isOnline = query.isOnline === 'true';
      }

      if (query.location) {
        where.location = { contains: query.location, mode: 'insensitive' };
      }

      const orderBy: any = {};
      const sortField = query.sortBy || 'startTime';
      const sortDir = query.sortOrder || 'asc';
      orderBy[sortField] = sortDir;

      const [data, total] = await Promise.all([
        this.prisma.events.findMany({
          where,
          orderBy,
          skip,
          take: limit,
          include: { user: true, _count: { select: { Bookings: true } } },
        }),
        this.prisma.events.count({ where }),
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
      const event = await this.prisma.events.findUnique({
        where: {
          id,
        },
        include: {
          user: true,
          _count: { select: { Bookings: true } },
        },
      });

      if (!event) {
        throw new NotFoundException('Event not found');
      }

      return event;
    }

    async update(id: number, updateEventDto: UpdateEventDto) {
      const event = await this.findOne(id);

      const updated = await this.prisma.events.update({
        where: { id },
        data: updateEventDto,
      });

      const notification = await this.notificationsService.create({
        userId: event.userId,
        type: 'EVENT_UPDATED',
        title: 'Event Updated',
        message: `The event "${updated.title}" has been updated.`,
        data: { eventId: updated.id },
      });

      await this.notificationsGateway.sendNotification(event.userId, notification);

      return updated;
    }

    async remove(id: number) {
      await this.findOne(id);

      return await this.prisma.events.delete({
        where: {
          id,
        },
      });
    }


    async getEeventsByUSer(userId: number) {
      try {
        const events = await this.prisma.events.findMany({
          where:{
            userId
          }
        });
        return events;  
      } catch (error) {
        throw new NotFoundException('No events found for this user');
      }
    }

    
  }