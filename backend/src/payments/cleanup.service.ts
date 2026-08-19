import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CleanupService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(CleanupService.name);
  private timer: NodeJS.Timeout | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  onModuleInit() {
    const intervalMinutes =
      this.configService.get<number>('stripe.cleanupIntervalMinutes') ?? 5;
    const intervalMs = Math.max(1, intervalMinutes) * 60 * 1000;

    this.timer = setInterval(() => {
      void this.expireStalePendingBookings();
    }, intervalMs);

    this.timer.unref?.();
    this.logger.log(
      `Stale pending booking cleanup scheduled every ${intervalMinutes} min`,
    );
  }

  onModuleDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async expireStalePendingBookings() {
    const windowMinutes =
      this.configService.get<number>('stripe.reservationWindowMinutes') ?? 30;
    const cutoff = new Date(Date.now() - windowMinutes * 60 * 1000);

    const staleBookings = await this.prisma.booking.findMany({
      where: {
        status: 'PENDING',
        createdAt: { lt: cutoff },
      },
      select: { id: true },
    });

    if (staleBookings.length === 0) {
      return;
    }

    for (const booking of staleBookings) {
      const result = await this.prisma.$transaction([
        this.prisma.payment.updateMany({
          where: { bookingId: booking.id, status: 'PENDING' },
          data: { status: 'FAILED' },
        }),
        this.prisma.booking.updateMany({
          where: { id: booking.id, status: 'PENDING' },
          data: { status: 'EXPIRED' },
        }),
      ]);

      this.logger.log(
        `Expired pending booking ${booking.id} ` +
          `(payments updated: ${result[0].count}, bookings updated: ${result[1].count})`,
      );
    }
  }
}
