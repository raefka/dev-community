import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dtos/create-booking.dto';
import { UpdateBookingDto } from './dtos/update-booking.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';

@Injectable()
export class BookingService {
  constructor(
    private prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
    private readonly notificationsGateway: NotificationsGateway,
  ) {}

  async create(createBookingDto: CreateBookingDto) {
    const event = await this.prisma.events.findUnique({
      where: {
        id: createBookingDto.eventId,
      },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const user = await this.prisma.user.findUnique({
      where: {
        id: createBookingDto.userId,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existingBooking = await this.prisma.booking.findFirst({
      where: {
        userId: createBookingDto.userId,
        eventId: createBookingDto.eventId,
      },
    });

    if (existingBooking) {
      throw new ConflictException(
        'User already booked this event',
      );
    }

    const bookingsCount = await this.prisma.booking.count({
      where: {
        eventId: createBookingDto.eventId,
      },
    });

    if (bookingsCount >= event.nbrOfParticipants) {
      throw new ConflictException(
        'Event is full',
      );
    }

    const booking = await this.prisma.booking.create({
      data: {
        userId: createBookingDto.userId,
        eventId: createBookingDto.eventId,
      },
      include: {
        user: true,
        event: true,
      },
    });

    const notification = await this.notificationsService.create({
      userId: booking.userId,
      type: 'BOOKING_CONFIRMED',
      title: 'Booking Confirmed',
      message: `You have booked "${booking.event.title}".`,
      data: { eventId: booking.eventId, bookingId: booking.id },
    });

    await this.notificationsGateway.sendNotification(booking.userId, notification);

    return booking;
  }

  async findAll() {
    return await this.prisma.booking.findMany({
      include: {
        user: true,
        event: true,
      },
    });
  }

  async findOne(id: number) {
    const booking = await this.prisma.booking.findUnique({
      where: {
        id,
      },
      include: {
        user: true,
        event: true,
      },
    });

    if (!booking) {
      throw new NotFoundException(
        'Booking not found',
      );
    }

    return booking;
  }

  async getBookingByUser(userId: number) {
    try {
      const bookings = await this.prisma.booking.findMany({
        where:{
          userId
        }
      });
      return bookings;  
    } catch (error) {
      throw new NotFoundException('No bookings found for this user');
    }
  }

  async getBookingsPerEvent(eventId: number) {
    try {
      const bookings = await this.prisma.booking.findMany({
        where:{
          eventId
        }
      });
      return bookings;  
    } catch (error) {
      throw new NotFoundException('No bookings found for this event');
    }
  }

  async update(
    id: number,
    updateBookingDto: UpdateBookingDto,
  ) {
    await this.findOne(id);

    return await this.prisma.booking.update({
      where: {
        id,
      },
      data: updateBookingDto,
      include: {
        user: true,
        event: true,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return await this.prisma.booking.delete({
      where: {
        id,
      },
    });
  }
}