import { Test } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import { BookingService } from './booking.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';

describe('BookingService', () => {
  let service: BookingService;
  let prisma: {
    events: { findUnique: jest.Mock };
    user: { findUnique: jest.Mock };
    booking: { findFirst: jest.Mock; count: jest.Mock; create: jest.Mock };
    $transaction: jest.Mock;
  };
  let notificationsService: { create: jest.Mock };
  let notificationsGateway: { sendNotification: jest.Mock };

  const makeTx = () => ({
    $queryRaw: jest.fn(),
    booking: {
      findFirst: jest.fn(),
      count: jest.fn(),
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
      },
      $transaction: jest.fn(),
    };
    notificationsService = { create: jest.fn() };
    notificationsGateway = { sendNotification: jest.fn() };

    const module = await Test.createTestingModule({
      providers: [
        BookingService,
        { provide: PrismaService, useValue: prisma },
        { provide: NotificationsService, useValue: notificationsService },
        { provide: NotificationsGateway, useValue: notificationsGateway },
      ],
    }).compile();

    service = module.get(BookingService);
  });

  describe('booking an event', () => {
    beforeEach(() => {
      prisma.events.findUnique.mockResolvedValue({
        id: 10,
        title: 'Free Meetup',
        nbrOfParticipants: 100,
      });
      prisma.user.findUnique.mockResolvedValue({ id: 1, email: 'a@b.c' });
    });

    it('creates a CONFIRMED booking and sends notification', async () => {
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

  describe('capacity race (two concurrent attempts for the last seat)', () => {
    it('allows only the first booking to get the seat, the second gets 409', async () => {
      prisma.events.findUnique.mockResolvedValue({
        id: 30,
        title: 'Sold Out Soon',
        nbrOfParticipants: 1,
      });
      prisma.user.findUnique.mockResolvedValue({ id: 2, email: 'a@b.c' });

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
          return cb(tx);
        });
        queue = run.catch(() => undefined);
        return run;
      });

      const [first, second] = await Promise.allSettled([
        service.create({ userId: 2, eventId: 30 }),
        service.create({ userId: 3, eventId: 30 }),
      ]);

      expect(first.status).toBe('fulfilled');
      expect(
        (first as PromiseFulfilledResult<{ status: string }>).value.status,
      ).toBe('CONFIRMED');
      expect(second.status).toBe('rejected');
      expect((second as PromiseRejectedResult).reason).toBeInstanceOf(
        ConflictException,
      );
    });
  });
});
