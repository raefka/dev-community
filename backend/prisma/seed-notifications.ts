import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding notifications for existing data...');

  const existingCount = await prisma.notification.count();
  if (existingCount > 0) {
    console.log(`Notifications already exist (${existingCount}), skipping seed.`);
    return;
  }

  const events = await prisma.events.findMany({ include: { user: true } });
  for (const event of events) {
    await prisma.notification.create({
      data: {
        userId: event.userId,
        type: 'EVENT_CREATED',
        title: 'Event Created',
        message: `Your event "${event.title}" has been created.`,
        data: { eventId: event.id },
      },
    });
    console.log(`  Notification for event "${event.title}" (user ${event.userId})`);
  }

  const bookings = await prisma.booking.findMany({
    include: { event: true, user: true },
  });
  for (const booking of bookings) {
    await prisma.notification.create({
      data: {
        userId: booking.userId,
        type: 'BOOKING_CONFIRMED',
        title: 'Booking Confirmed',
        message: `You have booked "${booking.event.title}".`,
        data: { eventId: booking.eventId, bookingId: booking.id },
      },
    });
    console.log(`  Notification for booking "${booking.event.title}" (user ${booking.userId})`);
  }

  const total = await prisma.notification.count();
  console.log(`\nDone. Created ${total} notifications.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
