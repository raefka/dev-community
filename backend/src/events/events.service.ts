  import {
    Injectable,
    NotFoundException,
  } from '@nestjs/common';

  import { PrismaService } from '../prisma/prisma.service';

  import { CreateEventDto } from './dtos/create-event.dto';
  import { UpdateEventDto } from './dtos/update-event.dto';

  @Injectable()
  export class EventsService {
    constructor(private prisma: PrismaService) {}

    async create(createEventDto: CreateEventDto) {
      return this.prisma.events.create({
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
      await this.findOne(id);

      return await this.prisma.events.update({
        where: {
          id,
        },
        data: updateEventDto,
      });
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