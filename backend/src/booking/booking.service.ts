import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dtos/create-booking.dto';
import { UpdateBookingDto } from './dtos/update-booking.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';
import { StripeService } from '../payments/stripe.service';

@Injectable()
export class BookingService {
  private readonly logger = new Logger(BookingService.name);

  constructor(
    private prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
    private readonly notificationsGateway: NotificationsGateway,
    private readonly stripeService: StripeService,
    private readonly configService: ConfigService,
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

    if (event.price === 0) {
      return this.bookFreeEvent(eventId, userId, event.title);
    }

    return this.bookPaidEvent(event, user.id);
  }

  private async bookFreeEvent(eventId: number, userId: number, title: string) {
    const booking = await this.reserveSeat(eventId, userId, 'CONFIRMED');

    const notification = await this.notificationsService.create({
      userId: booking.userId,
      type: 'BOOKING_CONFIRMED',
      title: 'Booking Confirmed',
      message: `You have booked "${title}".`,
      data: { eventId: booking.eventId, bookingId: booking.id },
    });

    await this.notificationsGateway.sendNotification(
      booking.userId,
      notification,
    );

    return booking;
  }

  private async bookPaidEvent(
    event: { id: number; title: string; price: number },
    userId: number,
  ) {
    const booking = await this.reserveSeat(event.id, userId, 'PENDING', {
      amount: event.price,
      currency: 'usd',
    });

    const frontendUrl =
      this.configService.get<string>('frontendUrl') || 'http://localhost:3000';

    let checkoutSession: Awaited<
      ReturnType<typeof this.stripeService.createCheckoutSession>
    >;
    try {
      checkoutSession = await this.stripeService.createCheckoutSession({
        bookingId: booking.id,
        eventId: event.id,
        userId,
        title: event.title,
        amount: event.price,
        currency: 'usd',
        successUrl: `${frontendUrl}/event/${event.id}?payment=success`,
        cancelUrl: `${frontendUrl}/event/${event.id}?payment=cancelled`,
      });
    } catch (error) {
      this.logger.error(
        `Failed to create Stripe checkout for booking ${booking.id}`,
        error,
      );
      await this.expireBooking(booking.id);
      throw error;
    }

    if (checkoutSession.id) {
      await this.prisma.payment.update({
        where: { bookingId: booking.id },
        data: { stripeCheckoutSessionId: checkoutSession.id },
      });
    }

    return {
      booking,
      checkoutUrl: checkoutSession.url,
    };
  }

  /**
   * Reserves a seat for an event inside a transaction.
   *
   * The Events row is locked (SELECT ... FOR UPDATE) so that concurrent
   * booking attempts for the same event are serialized: only the first
   * transaction can insert while capacity remains, later ones observe the
   * updated count and are rejected with 409.
   */
  private async reserveSeat(
    eventId: number,
    userId: number,
    status: 'PENDING' | 'CONFIRMED',
    paymentData?: { amount: number; currency: string },
  ) {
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
            status: { in: ['CONFIRMED', 'PENDING'] },
          },
        });

        if (bookingsCount >= capacity) {
          throw new ConflictException('Event is full');
        }

        const booking = await tx.booking.create({
          data: {
            userId,
            eventId,
            status,
          },
          include: {
            user: true,
            event: true,
          },
        });

        if (paymentData) {
          await tx.payment.create({
            data: {
              bookingId: booking.id,
              amount: paymentData.amount,
              currency: paymentData.currency,
              status: 'PENDING',
            },
          });
        }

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

  private async expireBooking(bookingId: number) {
    await this.prisma.$transaction([
      this.prisma.payment.updateMany({
        where: { bookingId, status: 'PENDING' },
        data: { status: 'FAILED' },
      }),
      this.prisma.booking.updateMany({
        where: { id: bookingId, status: 'PENDING' },
        data: { status: 'EXPIRED' },
      }),
    ]);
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

  async getBookingStatus(id: number) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        payment: { select: { status: true, stripeCheckoutSessionId: true } },
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return {
      bookingId: booking.id,
      status: booking.status,
      paymentStatus: booking.payment?.status ?? null,
      checkoutSessionId: booking.payment?.stripeCheckoutSessionId ?? null,
    };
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
