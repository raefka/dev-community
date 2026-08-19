import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { CleanupService } from './cleanup.service';
import { PrismaService } from '../prisma/prisma.service';

describe('CleanupService', () => {
  let service: CleanupService;
  let prisma: {
    booking: { findMany: jest.Mock; updateMany: jest.Mock };
    payment: { updateMany: jest.Mock };
    $transaction: jest.Mock;
  };
  let configService: { get: jest.Mock };

  beforeEach(async () => {
    prisma = {
      booking: { findMany: jest.fn(), updateMany: jest.fn() },
      payment: { updateMany: jest.fn() },
      $transaction: jest.fn(),
    };
    configService = { get: jest.fn() };

    const module = await Test.createTestingModule({
      providers: [
        CleanupService,
        { provide: PrismaService, useValue: prisma },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get(CleanupService);
  });

  it('expires stale PENDING bookings and their PENDING payments', async () => {
    configService.get.mockReturnValue(30);
    prisma.booking.findMany.mockResolvedValue([{ id: 1 }, { id: 2 }]);
    prisma.$transaction.mockResolvedValue([{ count: 1 }, { count: 1 }]);

    await service.expireStalePendingBookings();

    expect(prisma.booking.findMany).toHaveBeenCalledWith({
      where: {
        status: 'PENDING',
        createdAt: { lt: expect.any(Date) },
      },
      select: { id: true },
    });

    expect(prisma.$transaction).toHaveBeenCalledTimes(2);
    expect(prisma.payment.updateMany).toHaveBeenCalledWith({
      where: { bookingId: 1, status: 'PENDING' },
      data: { status: 'FAILED' },
    });
    expect(prisma.booking.updateMany).toHaveBeenCalledWith({
      where: { id: 1, status: 'PENDING' },
      data: { status: 'EXPIRED' },
    });
  });

  it('does nothing when there are no stale bookings', async () => {
    prisma.booking.findMany.mockResolvedValue([]);

    await service.expireStalePendingBookings();

    expect(prisma.$transaction).not.toHaveBeenCalled();
  });
});
