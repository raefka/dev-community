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
          startTime: createEventDto.startTime,
          endTime: createEventDto.endTime,
          location: createEventDto.location,
          url: createEventDto.url,
          infosource: createEventDto.infosource,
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

    async findAll() {
      return await this.prisma.events.findMany({
        include: {
          user: true,
        },
      });
    }

    async findOne(id: number) {
      const event = await this.prisma.events.findUnique({
        where: {
          id,
        },
        include: {
          user: true,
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