import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from 'src/prisma/prisma.service';
import { Telegraf, Markup } from 'telegraf';
import { randomBytes } from 'crypto';

@Injectable()
export class TelegramService implements OnModuleInit {
  private readonly logger = new Logger(TelegramService.name);
  private bot: Telegraf;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {}

  async onModuleInit() {
    const token = this.configService.get<string>('telegramBotToken');
    if (!token || token === 'your-telegram-bot-token') {
      this.logger.warn('TELEGRAM_BOT_TOKEN not configured. Bot not started.');
      return;
    }

    this.bot = new Telegraf(token);

    this.bot.start((ctx) =>
      ctx.reply(
        'Welcome to Dev Community Bot!\n\n' +
          'Available commands:\n' +
          '/link <token> - Link your Telegram account to your Dev Community profile\n' +
          '/me - View your account information\n' +
          '/events - List upcoming events\n' +
          '/myevents - List events you created\n' +
          '/bookings - View your bookings\n' +
          '/notifications - View your unread notifications\n\n' +
          'To get a link token, go to your profile on the Dev Community web app and click "Link Telegram".',
      ),
    );

    this.bot.command('link', async (ctx) => {
      const token = ctx.message.text.split(' ').slice(1).join(' ').trim();
      if (!token) {
        return ctx.reply(
          'Usage: /link <token>\nGet a token from your Dev Community profile page.',
        );
      }

      const user = await this.prisma.user.findFirst({
        where: { telegramLinkToken: token },
      });

      if (!user) {
        return ctx.reply(
          'Invalid or expired token. Please generate a new one from your profile page.',
        );
      }

      const chatId = ctx.chat.id.toString();

      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          telegramId: chatId,
          telegramLinkToken: null,
        },
      });

      return ctx.reply(
        `✅ Successfully linked your Telegram account to ${user.email}!\n\n` +
          `You can now use:\n` +
          `/me - View your profile\n` +
          `/events - Browse events\n` +
          `/bookings - Check your bookings\n` +
          `/notifications - See notifications`,
      );
    });

    this.bot.command('me', async (ctx) => {
      const user = await this.findUserByChatId(ctx.chat.id.toString());
      if (!user)
        return ctx.reply('Please link your account first using /link <token>');

      const lines = [
        `👤 *Your Profile*`,
        `Email: ${user.email}`,
        `Name: ${user.name || 'Not set'}`,
        `City: ${user.city || 'Not set'}`,
        `Experience: ${user.experienceLevel || 'Not set'}`,
        `Technologies: ${user.technologies.length > 0 ? user.technologies.join(', ') : 'None'}`,
        `Soft Skills: ${user.softSkills.length > 0 ? user.softSkills.join(', ') : 'None'}`,
        `Member since: ${user.createdAt.toLocaleDateString()}`,
      ];

      return ctx.reply(lines.join('\n'), { parse_mode: 'Markdown' });
    });

    this.bot.command('events', async (ctx) => {
      const events = await this.prisma.events.findMany({
        orderBy: { startTime: 'asc' },
        take: 10,
        include: { user: { select: { name: true, email: true } } },
      });

      if (events.length === 0) {
        return ctx.reply('No upcoming events found.');
      }

      const lines = events.map(
        (e, i) =>
          `${i + 1}. *${e.title}*\n` +
          `   📅 ${new Date(e.startTime).toLocaleDateString()} - ${new Date(e.endTime).toLocaleDateString()}\n` +
          `   📍 ${e.location} ${e.isOnline ? '(Online)' : ''}\n` +
          `   👤 By: ${e.user.name || e.user.email}\n` +
          `   💰 Free`,
      );

      return ctx.reply(`*Upcoming Events:*\n\n${lines.join('\n\n')}`, {
        parse_mode: 'Markdown',
      });
    });

    this.bot.command('myevents', async (ctx) => {
      const user = await this.findUserByChatId(ctx.chat.id.toString());
      if (!user)
        return ctx.reply('Please link your account first using /link <token>');

      const events = await this.prisma.events.findMany({
        where: { userId: user.id },
        orderBy: { startTime: 'desc' },
        take: 10,
        include: { _count: { select: { Bookings: true } } },
      });

      if (events.length === 0) {
        return ctx.reply('You have not created any events yet.');
      }

      const lines = events.map(
        (e, i) =>
          `${i + 1}. *${e.title}*\n` +
          `   📅 ${new Date(e.startTime).toLocaleDateString()}\n` +
          `   📍 ${e.location}\n` +
          `   👥 ${e._count.Bookings} bookings`,
      );

      return ctx.reply(`*Your Events:*\n\n${lines.join('\n\n')}`, {
        parse_mode: 'Markdown',
      });
    });

    this.bot.command('bookings', async (ctx) => {
      const user = await this.findUserByChatId(ctx.chat.id.toString());
      if (!user)
        return ctx.reply('Please link your account first using /link <token>');

      const bookings = await this.prisma.booking.findMany({
        where: { userId: user.id },
        include: {
          event: { select: { title: true, startTime: true, location: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      });

      if (bookings.length === 0) {
        return ctx.reply('You have no bookings.');
      }

      const lines = bookings.map(
        (b, i) =>
          `${i + 1}. *${b.event.title}*\n` +
          `   📅 ${new Date(b.event.startTime).toLocaleDateString()}\n` +
          `   📍 ${b.event.location}\n` +
          `   Booked: ${new Date(b.createdAt).toLocaleDateString()}`,
      );

      return ctx.reply(`*Your Bookings:*\n\n${lines.join('\n\n')}`, {
        parse_mode: 'Markdown',
      });
    });

    this.bot.command('notifications', async (ctx) => {
      const user = await this.findUserByChatId(ctx.chat.id.toString());
      if (!user)
        return ctx.reply('Please link your account first using /link <token>');

      const notifications = await this.prisma.notification.findMany({
        where: { userId: user.id, read: false },
        orderBy: { createdAt: 'desc' },
        take: 10,
      });

      if (notifications.length === 0) {
        return ctx.reply('You have no unread notifications. 🎉');
      }

      const lines = notifications.map(
        (n, i) =>
          `${i + 1}. *${n.title}*\n${n.message}\n_${new Date(n.createdAt).toLocaleString()}_`,
      );

      return ctx.reply(
        `*Unread Notifications (${notifications.length}):*\n\n${lines.join('\n\n')}`,
        { parse_mode: 'Markdown' },
      );
    });

    this.bot.catch((err) => {
      this.logger.error('Telegram bot error:', err);
    });

    this.bot.launch();
    this.logger.log('Telegram bot started');
  }

  async generateLinkToken(userId: number): Promise<string> {
    const token = randomBytes(24).toString('hex');
    await this.prisma.user.update({
      where: { id: userId },
      data: { telegramLinkToken: token },
    });
    return token;
  }

  private async findUserByChatId(chatId: string) {
    return this.prisma.user.findUnique({ where: { telegramId: chatId } });
  }
}
