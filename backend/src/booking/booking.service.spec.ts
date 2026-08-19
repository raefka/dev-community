import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { ConflictException } from '@nestjs/common';
import { BookingService } from './booking.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';
import { StripeService } from '../payments/stripe.service';

describe('BookingService', () => {
  let service: BookingService;
  let prisma: {
    events: { findUnique: jest.Mock };
    user: { findUnique: jest.Mock };
    booking: { findFirst: jest.Mock; count: jest.Mock; create: jest.Mock };
    payment: { create: jest.Mock; update: jest.Mock; updateMany: jest.Mock };
    $transaction: jest.Mock;
  };
  let notificationsService: { create: jest.Mock };
  let notificationsGateway: { sendNotification: jest.Mock };
  let stripeService: { createCheckoutSession: jest.Mock };
  let configService: { get: jest.Mock };

  const makeTx = () => ({
    $queryRaw: jest.fn(),
    booking: {
      findFirst: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
    },
    payment: {
      create: jest.fn(),
    },
  });

  beforeEach(async () => {
    prisma = {
      events: { findUnique: jest.fn() },
      user: { findUnique: jest.fn() },
      booking: {
        findFirst: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        updateMany: jest.fn(),
      },
      payment: { create: jest.fn(), update: jest.fn(), updateMany: jest.fn() },
      $transaction: jest.fn(),
    };
    notificationsService = { create: jest.fn() };
    notificationsGateway = { sendNotification: jest.fn() };
    stripeService = { createCheckoutSession: jest.fn() };
    configService = { get: jest.fn() };

    const module = await Test.createTestingModule({
      providers: [
        BookingService,
        { provide: PrismaService, useValue: prisma },
        { provide: NotificationsService, useValue: notificationsService },
        { provide: NotificationsGateway, useValue: notificationsGateway },
        { provide: StripeService, useValue: stripeService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get(BookingService);
  });

  describe('free event (price = 0)', () => {
    beforeEach(() => {
      prisma.events.findUnique.mockResolvedValue({
        id: 10,
        title: 'Free Meetup',
        price: 0,
        nbrOfParticipants: 100,
      });
      prisma.user.findUnique.mockResolvedValue({ id: 1, email: 'a@b.c' });
    });

    it('creates a CONFIRMED booking without touching Stripe', async () => {
      const tx = makeTx();
      tx.$queryRaw.mockResolvedValue([{ id: 10, nbrOfParticipants: 100 }]);
      tx.booking.findFirst.mockResolvedValue(null);
      tx.booking.count.mockResolvedValue(0);
      const booking = {
        id: 5,
        userId: 1,
        eventId: 10,
        status: 'CONFIRMED',
        user: { id: 1 },
        event: { id: 10, title: 'Free Meetup' },
      };
      tx.booking.create.mockResolvedValue(booking);
      prisma.$transaction.mockImplementation((cb) => cb(tx));
      notificationsService.create.mockResolvedValue({ id: 1 });
      notificationsGateway.sendNotification.mockResolvedValue(undefined);

      const result = await service.create({ userId: 1, eventId: 10 });

      expect(result).toEqual(booking);
      expect(prisma.$transaction).toHaveBeenCalled();
      expect(tx.$queryRaw).toHaveBeenCalled();
      expect(tx.booking.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            status: 'CONFIRMED',
            eventId: 10,
            userId: 1,
          }),
        }),
      );
      expect(tx.payment.create).not.toHaveBeenCalled();
      expect(stripeService.createCheckoutSession).not.toHaveBeenCalled();
      expect(notificationsService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'BOOKING_CONFIRMED',
          userId: 1,
        }),
      );
    });

    it('rejects with 409 when the event is full', async () => {
      const tx = makeTx();
      tx.$queryRaw.mockResolvedValue([{ id: 10, nbrOfParticipants: 100 }]);
      tx.booking.findFirst.mockResolvedValue(null);
      tx.booking.count.mockResolvedValue(100);
      prisma.$transaction.mockImplementation((cb) => cb(tx));

      await expect(service.create({ userId: 1, eventId: 10 })).rejects.toThrow(
        ConflictException,
      );
      expect(tx.booking.create).not.toHaveBeenCalled();
    });

    it('rejects with 409 when the user already booked', async () => {
      const tx = makeTx();
      tx.$queryRaw.mockResolvedValue([{ id: 10, nbrOfParticipants: 100 }]);
      tx.booking.findFirst.mockResolvedValue({ id: 3 });
      prisma.$transaction.mockImplementation((cb) => cb(tx));

      await expect(service.create({ userId: 1, eventId: 10 })).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('paid event (price > 0)', () => {
    beforeEach(() => {
      prisma.events.findUnique.mockResolvedValue({
        id: 20,
        title: 'Paid Workshop',
        price: 2500,
        nbrOfParticipants: 1,
      });
      prisma.user.findUnique.mockResolvedValue({ id: 1, email: 'a@b.c' });
      configService.get.mockReturnValue('http://localhost:3000');
    });

    it('creates a PENDING booking + PENDING payment and returns the checkout URL', async () => {
      const tx = makeTx();
      tx.$queryRaw.mockResolvedValue([{ id: 20, nbrOfParticipants: 1 }]);
      tx.booking.findFirst.mockResolvedValue(null);
      tx.booking.count.mockResolvedValue(0);
      const booking = {
        id: 9,
        userId: 1,
        eventId: 20,
        status: 'PENDING',
        user: { id: 1 },
        event: { id: 20, title: 'Paid Workshop' },
      };
      tx.booking.create.mockResolvedValue(booking);
      tx.payment.create.mockResolvedValue({
        id: 1,
        bookingId: 9,
        amount: 2500,
        currency: 'usd',
        status: 'PENDING',
      });
      prisma.$transaction.mockImplementation((cb) => cb(tx));

      stripeService.createCheckoutSession.mockResolvedValue({
        id: 'cs_123',
        url: 'https://checkout.stripe.com/c/pay/cs_123',
      });
      prisma.payment.update.mockResolvedValue({});

      const result = await service.create({ userId: 1, eventId: 20 });

      expect(result.booking).toEqual(booking);
      expect(result.checkoutUrl).toBe(
        'https://checkout.stripe.com/c/pay/cs_123',
      );
      expect(tx.booking.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ status: 'PENDING' }),
        }),
      );
      expect(tx.payment.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            bookingId: 9,
            amount: 2500,
            currency: 'usd',
            status: 'PENDING',
          }),
        }),
      );
      expect(stripeService.createCheckoutSession).toHaveBeenCalledWith({
        bookingId: 9,
        eventId: 20,
        userId: 1,
        title: 'Paid Workshop',
        amount: 2500,
        currency: 'usd',
        successUrl: 'http://localhost:3000/event/20?payment=success',
        cancelUrl: 'http://localhost:3000/event/20?payment=cancelled',
      });
      expect(prisma.payment.update).toHaveBeenCalledWith({
        where: { bookingId: 9 },
        data: { stripeCheckoutSessionId: 'cs_123' },
      });
      expect(notificationsService.create).not.toHaveBeenCalled();
    });

    it('releases the held seat (EXPIRED) when the Stripe checkout call fails', async () => {
      const tx = makeTx();
      tx.$queryRaw.mockResolvedValue([{ id: 20, nbrOfParticipants: 1 }]);
      tx.booking.findFirst.mockResolvedValue(null);
      tx.booking.count.mockResolvedValue(0);
      tx.booking.create.mockResolvedValue({
        id: 9,
        userId: 1,
        eventId: 20,
        status: 'PENDING',
      });
      prisma.$transaction.mockImplementation(
        (arg: unknown | ((tx: ReturnType<typeof makeTx>) => unknown)) => {
          if (typeof arg === 'function') {
            return arg(tx);
          }
          return Promise.resolve([{ count: 1 }, { count: 1 }]);
        },
      );
      stripeService.createCheckoutSession.mockRejectedValue(
        new Error('stripe down'),
      );

      await expect(service.create({ userId: 1, eventId: 20 })).rejects.toThrow(
        'stripe down',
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

    it('rejects with 409 when the last seat is taken', async () => {
      const tx = makeTx();
      tx.$queryRaw.mockResolvedValue([{ id: 20, nbrOfParticipants: 1 }]);
      tx.booking.findFirst.mockResolvedValue(null);
      tx.booking.count.mockResolvedValue(1);
      prisma.$transaction.mockImplementation((cb) => cb(tx));

      await expect(service.create({ userId: 1, eventId: 20 })).rejects.toThrow(
        ConflictException,
      );
      expect(stripeService.createCheckoutSession).not.toHaveBeenCalled();
    });
  });

  describe('capacity race (two concurrent attempts for the last seat)', () => {
    it('allows only the first booking to get the seat, the second gets 409', async () => {
      prisma.events.findUnique.mockResolvedValue({
        id: 30,
        title: 'Sold Out Soon',
        price: 500,
        nbrOfParticipants: 1,
      });
      prisma.user.findUnique.mockResolvedValue({ id: 2, email: 'a@b.c' });

      // Both transactions target the same event row. The FOR UPDATE lock in the
      // service serializes them at the database level; here we emulate that with
      // a promise queue so the second transaction only runs after the first one
      // has committed (inserted its booking), forcing it to see the full event.
      let firstCommitted = false;
      let queue: Promise<unknown> = Promise.resolve();
      prisma.$transaction.mockImplementation((cb) => {
        const run = queue.then(() => {
          const tx = makeTx();
          tx.$queryRaw.mockResolvedValue([{ id: 30, nbrOfParticipants: 1 }]);
          tx.booking.findFirst.mockResolvedValue(null);
          tx.booking.count.mockImplementation(() =>
            Promise.resolve(firstCommitted ? 1 : 0),
          );
          tx.booking.create.mockImplementation((args) => {
            firstCommitted = true;
            return Promise.resolve({
              id: 77,
              ...args.data,
              user: { id: 2 },
              event: { id: 30, title: 'Sold Out Soon' },
            });
          });
          tx.payment.create.mockResolvedValue({ id: 1 });
          return cb(tx);
        });
        queue = run.catch(() => undefined);
        return run;
      });
      stripeService.createCheckoutSession.mockResolvedValue({
        id: 'cs_race',
        url: 'https://checkout.stripe.com/c/pay/cs_race',
      });
      prisma.payment.update.mockResolvedValue({});

      const [first, second] = await Promise.allSettled([
        service.create({ userId: 2, eventId: 30 }),
        service.create({ userId: 3, eventId: 30 }),
      ]);

      expect(first.status).toBe('fulfilled');
      expect(
        (first as PromiseFulfilledResult<{ booking: { status: string } }>).value
          .booking.status,
      ).toBe('PENDING');
      expect(second.status).toBe('rejected');
      expect((second as PromiseRejectedResult).reason).toBeInstanceOf(
        ConflictException,
      );
    });
  });
});
