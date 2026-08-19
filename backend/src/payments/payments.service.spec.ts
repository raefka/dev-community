import { Test } from '@nestjs/testing';
import { PaymentsService } from './payments.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';
import Stripe from 'stripe';

describe('PaymentsService', () => {
  let service: PaymentsService;
  let prisma: {
    payment: {
      findUnique: jest.Mock;
      update: jest.Mock;
      updateMany: jest.Mock;
    };
    booking: {
      findUnique: jest.Mock;
      update: jest.Mock;
      updateMany: jest.Mock;
    };
  };
  let notificationsService: { create: jest.Mock };
  let notificationsGateway: { sendNotification: jest.Mock };

  beforeEach(async () => {
    prisma = {
      payment: {
        findUnique: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
      booking: {
        findUnique: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
    };
    notificationsService = { create: jest.fn() };
    notificationsGateway = { sendNotification: jest.fn() };

    const module = await Test.createTestingModule({
      providers: [
        PaymentsService,
        { provide: PrismaService, useValue: prisma },
        { provide: NotificationsService, useValue: notificationsService },
        { provide: NotificationsGateway, useValue: notificationsGateway },
      ],
    }).compile();

    service = module.get(PaymentsService);
  });

  const makeEvent = (type: string, object: unknown): Stripe.Event =>
    ({
      id: 'evt_1',
      type,
      data: { object },
    }) as unknown as Stripe.Event;

  describe('checkout.session.completed', () => {
    const session = {
      id: 'cs_1',
      payment_intent: 'pi_1',
    } as unknown as Stripe.Checkout.Session;

    it('sets Payment SUCCEEDED, saves the payment intent id and confirms the Booking', async () => {
      prisma.payment.findUnique.mockResolvedValue({
        id: 1,
        bookingId: 9,
        status: 'PENDING',
      });
      prisma.payment.updateMany.mockResolvedValue({ count: 1 });
      prisma.booking.update.mockResolvedValue({ id: 9, status: 'CONFIRMED' });
      prisma.booking.findUnique.mockResolvedValue({
        id: 9,
        userId: 1,
        eventId: 20,
        event: { title: 'Paid Workshop' },
      });
      notificationsService.create.mockResolvedValue({ id: 5 });
      notificationsGateway.sendNotification.mockResolvedValue(undefined);

      await service.handleStripeEvent(
        makeEvent('checkout.session.completed', session),
      );

      expect(prisma.payment.updateMany).toHaveBeenCalledWith({
        where: { id: 1, status: { not: 'SUCCEEDED' } },
        data: { status: 'SUCCEEDED', stripePaymentIntentId: 'pi_1' },
      });
      expect(prisma.booking.update).toHaveBeenCalledWith({
        where: { id: 9 },
        data: { status: 'CONFIRMED' },
      });
      expect(notificationsService.create).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'BOOKING_CONFIRMED' }),
      );
    });

    it('is idempotent: does nothing when the Payment is already SUCCEEDED', async () => {
      prisma.payment.findUnique.mockResolvedValue({
        id: 1,
        bookingId: 9,
        status: 'SUCCEEDED',
      });
      prisma.payment.updateMany.mockResolvedValue({ count: 0 });

      await service.handleStripeEvent(
        makeEvent('checkout.session.completed', session),
      );

      expect(prisma.payment.updateMany).toHaveBeenCalled();
      expect(prisma.booking.update).not.toHaveBeenCalled();
      expect(notificationsService.create).not.toHaveBeenCalled();
    });

    it('ignores sessions that do not match a Payment', async () => {
      prisma.payment.findUnique.mockResolvedValue(null);

      await service.handleStripeEvent(
        makeEvent('checkout.session.completed', session),
      );

      expect(prisma.payment.updateMany).not.toHaveBeenCalled();
    });
  });

  describe('checkout.session.expired', () => {
    const session = { id: 'cs_expired' } as unknown as Stripe.Checkout.Session;

    it('marks the Payment FAILED and the Booking EXPIRED', async () => {
      prisma.payment.findUnique.mockResolvedValue({
        id: 2,
        bookingId: 9,
        status: 'PENDING',
      });
      prisma.payment.updateMany.mockResolvedValue({ count: 1 });
      prisma.booking.updateMany.mockResolvedValue({ count: 1 });

      await service.handleStripeEvent(
        makeEvent('checkout.session.expired', session),
      );

      expect(prisma.payment.updateMany).toHaveBeenCalledWith({
        where: { bookingId: 9, status: 'PENDING' },
        data: { status: 'FAILED' },
      });
      expect(prisma.booking.updateMany).toHaveBeenCalledWith({
        where: { id: 9, status: 'PENDING' },
        data: { status: 'EXPIRED' },
      });
    });
  });

  describe('payment_intent.payment_failed', () => {
    it('matches by metadata.bookingId and expires the booking', async () => {
      const paymentIntent = {
        id: 'pi_fail',
        metadata: { bookingId: '9' },
      } as unknown as Stripe.PaymentIntent;

      prisma.payment.findUnique.mockResolvedValue({
        id: 2,
        bookingId: 9,
        status: 'PENDING',
      });
      prisma.payment.updateMany.mockResolvedValue({ count: 1 });
      prisma.booking.updateMany.mockResolvedValue({ count: 1 });

      await service.handleStripeEvent(
        makeEvent('payment_intent.payment_failed', paymentIntent),
      );

      expect(prisma.payment.findUnique).toHaveBeenCalledWith({
        where: { bookingId: 9 },
      });
      expect(prisma.payment.updateMany).toHaveBeenCalledWith({
        where: { bookingId: 9, status: 'PENDING' },
        data: { status: 'FAILED' },
      });
    });
  });

  describe('charge.refunded', () => {
    const charge = {
      id: 'ch_1',
      payment_intent: 'pi_1',
      metadata: { bookingId: '9' },
    } as unknown as Stripe.Charge;

    it('marks the Payment REFUNDED and the Booking CANCELLED', async () => {
      prisma.payment.findUnique.mockResolvedValue({
        id: 1,
        bookingId: 9,
        status: 'SUCCEEDED',
      });
      prisma.payment.updateMany.mockResolvedValue({ count: 1 });
      prisma.booking.updateMany.mockResolvedValue({ count: 1 });

      await service.handleStripeEvent(makeEvent('charge.refunded', charge));

      expect(prisma.payment.updateMany).toHaveBeenCalledWith({
        where: { id: 1, status: { not: 'REFUNDED' } },
        data: { status: 'REFUNDED' },
      });
      expect(prisma.booking.updateMany).toHaveBeenCalledWith({
        where: { id: 9, status: { not: 'CANCELLED' } },
        data: { status: 'CANCELLED' },
      });
    });

    it('is idempotent: does nothing when already REFUNDED', async () => {
      prisma.payment.findUnique.mockResolvedValue({
        id: 1,
        bookingId: 9,
        status: 'REFUNDED',
      });
      prisma.payment.updateMany.mockResolvedValue({ count: 0 });

      await service.handleStripeEvent(makeEvent('charge.refunded', charge));

      expect(prisma.booking.updateMany).not.toHaveBeenCalled();
    });
  });

  describe('unhandled events', () => {
    it('ignores other event types', async () => {
      await service.handleStripeEvent(makeEvent('some.other.event', {}));
      expect(prisma.payment.findUnique).not.toHaveBeenCalled();
    });
  });
});
