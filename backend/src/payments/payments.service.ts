import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';
import { Payment } from '@prisma/client';
import Stripe from 'stripe';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
    private readonly notificationsGateway: NotificationsGateway,
  ) {}

  async handleStripeEvent(event: Stripe.Event): Promise<void> {
    switch (event.type) {
      case 'checkout.session.completed':
        await this.handleCheckoutSessionCompleted(event.data.object);
        break;
      case 'checkout.session.expired':
        await this.handleCheckoutSessionExpired(event.data.object);
        break;
      case 'payment_intent.payment_failed':
        await this.handlePaymentIntentFailed(event.data.object);
        break;
      case 'charge.refunded':
        await this.handleChargeRefunded(event.data.object);
        break;
      default:
        this.logger.log(`Ignoring unhandled Stripe event: ${event.type}`);
    }
  }

  private async handleCheckoutSessionCompleted(
    session: Stripe.Checkout.Session,
  ) {
    const payment = await this.prisma.payment.findUnique({
      where: { stripeCheckoutSessionId: session.id },
    });

    if (!payment) {
      this.logger.warn(
        `checkout.session.completed for unknown session ${session.id}`,
      );
      return;
    }

    const updated = await this.prisma.payment.updateMany({
      where: { id: payment.id, status: { not: 'SUCCEEDED' } },
      data: {
        status: 'SUCCEEDED',
        stripePaymentIntentId:
          typeof session.payment_intent === 'string'
            ? session.payment_intent
            : undefined,
      },
    });

    if (updated.count === 0) {
      this.logger.log(
        `Payment ${payment.id} already processed (status=${payment.status}), skipping`,
      );
      return;
    }

    await this.prisma.booking.update({
      where: { id: payment.bookingId },
      data: { status: 'CONFIRMED' },
    });

    await this.sendBookingConfirmedNotification(payment.bookingId);
  }

  private async handleCheckoutSessionExpired(session: Stripe.Checkout.Session) {
    const payment = await this.prisma.payment.findUnique({
      where: { stripeCheckoutSessionId: session.id },
    });

    if (!payment) {
      this.logger.warn(
        `checkout.session.expired for unknown session ${session.id}`,
      );
      return;
    }

    await this.expirePendingBooking(payment.bookingId);
  }

  private async handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent) {
    const bookingId = this.extractBookingId(paymentIntent.metadata);

    let payment: Payment | null = null;
    if (bookingId) {
      payment = await this.prisma.payment.findUnique({ where: { bookingId } });
    } else {
      payment = await this.prisma.payment.findUnique({
        where: { stripePaymentIntentId: paymentIntent.id },
      });
    }

    if (!payment) {
      this.logger.warn(
        `payment_intent.payment_failed for unknown intent ${paymentIntent.id}`,
      );
      return;
    }

    await this.expirePendingBooking(payment.bookingId);
  }

  private async handleChargeRefunded(charge: Stripe.Charge) {
    const bookingId = this.extractBookingId(charge.metadata);

    let payment: Payment | null = null;
    if (bookingId) {
      payment = await this.prisma.payment.findUnique({ where: { bookingId } });
    } else if (typeof charge.payment_intent === 'string') {
      payment = await this.prisma.payment.findUnique({
        where: { stripePaymentIntentId: charge.payment_intent },
      });
    }

    if (!payment) {
      this.logger.warn(`charge.refunded for unknown charge ${charge.id}`);
      return;
    }

    const updated = await this.prisma.payment.updateMany({
      where: { id: payment.id, status: { not: 'REFUNDED' } },
      data: { status: 'REFUNDED' },
    });

    if (updated.count === 0) {
      this.logger.log(`Payment ${payment.id} already refunded, skipping`);
      return;
    }

    await this.prisma.booking.updateMany({
      where: { id: payment.bookingId, status: { not: 'CANCELLED' } },
      data: { status: 'CANCELLED' },
    });
  }

  private async expirePendingBooking(bookingId: number) {
    const updatedPayment = await this.prisma.payment.updateMany({
      where: { bookingId, status: 'PENDING' },
      data: { status: 'FAILED' },
    });

    const updatedBooking = await this.prisma.booking.updateMany({
      where: { id: bookingId, status: 'PENDING' },
      data: { status: 'EXPIRED' },
    });

    if (updatedPayment.count === 0 && updatedBooking.count === 0) {
      this.logger.log(
        `Booking ${bookingId} already expired/processed, skipping`,
      );
    }
  }

  private extractBookingId(
    metadata: Stripe.Metadata | undefined,
  ): number | null {
    if (!metadata?.bookingId) return null;
    const parsed = Number(metadata.bookingId);
    return Number.isInteger(parsed) ? parsed : null;
  }

  private async sendBookingConfirmedNotification(bookingId: number) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    });

    if (!booking) return;

    const notification = await this.notificationsService.create({
      userId: booking.userId,
      type: 'BOOKING_CONFIRMED',
      title: 'Booking Confirmed',
      message: `Your payment for "${booking.event.title}" was successful.`,
      data: { eventId: booking.eventId, bookingId: booking.id },
    });

    try {
      await this.notificationsGateway.sendNotification(
        booking.userId,
        notification,
      );
    } catch (error) {
      this.logger.warn(
        `Failed to push notification for user ${booking.userId}: ${error}`,
      );
    }
  }
}
