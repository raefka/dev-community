import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';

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
    const { userId, eventId } = createBookingDto;

    const event = await this.prisma.events.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const booking = await this.reserveSeat(eventId, userId);

    const notification = await this.notificationsService.create({
      userId: booking.userId,
      type: 'BOOKING_CONFIRMED',
      title: 'Booking Confirmed',
      message: `You have booked "${event.title}".`,
      data: { eventId: booking.eventId, bookingId: booking.id },
    });

    await this.notificationsGateway.sendNotification(
      booking.userId,
      notification,
    );

    return booking;
  }

  /**
   * Reserves a seat for an event inside a transaction.
   *
   * The Events row is locked (SELECT ... FOR UPDATE) so that concurrent
   * booking attempts for the same event are serialized: only the first
   * transaction can insert while capacity remains, later ones observe the
   * updated count and are rejected with 409.
   */
  private async reserveSeat(eventId: number, userId: number) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const lockedRows = await tx.$queryRaw<
          { id: number; nbrOfParticipants: number }[]
        >`
          SELECT id, "nbrOfParticipants"
          FROM "Events"
          WHERE id = ${eventId}
          FOR UPDATE
        `;

        if (lockedRows.length === 0) {
          throw new NotFoundException('Event not found');
        }

        const existing = await tx.booking.findFirst({
          where: { userId, eventId },
        });

        if (existing) {
          throw new ConflictException('User already booked this event');
        }

        const capacity = Number(lockedRows[0].nbrOfParticipants);
        const bookingsCount = await tx.booking.count({
          where: {
            eventId,
            status: 'CONFIRMED',
          },
        });

        if (bookingsCount >= capacity) {
          throw new ConflictException('Event is full');
        }

        const booking = await tx.booking.create({
          data: {
            userId,
            eventId,
            status: 'CONFIRMED',
          },
          include: {
            user: true,
            event: true,
          },
        });

        return booking;
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('User already booked this event');
      }
      throw error;
    }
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
      throw new NotFoundException('Booking not found');
    }

    return booking;
  }

  async getBookingByUser(userId: number) {
    try {
      const bookings = await this.prisma.booking.findMany({
        where: {
          userId,
        },
      });
      return bookings;
    } catch {
      throw new NotFoundException('No bookings found for this user');
    }
  }

  async getBookingsPerEvent(eventId: number) {
    try {
      const bookings = await this.prisma.booking.findMany({
        where: {
          eventId,
        },
      });
      return bookings;
    } catch {
      throw new NotFoundException('No bookings found for this event');
    }
  }

  async update(id: number, updateBookingDto: UpdateBookingDto) {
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
