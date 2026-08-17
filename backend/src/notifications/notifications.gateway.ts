import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { OnGatewayConnection } from '@nestjs/websockets';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from './notifications.service';
import { verifySocketToken } from '../auth/socket-auth';
import type { AuthenticatedSocket } from '../auth/socket-auth';

@WebSocketGateway(5002, {
  cors: { origin: '*' },
  namespace: '/notifications',
})
export class NotificationsGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    const auth = verifySocketToken(client, this.jwtService, this.configService);

    if (!auth) {
      client.emit('error', 'Invalid token');
      client.disconnect();
      return;
    }

    client.userId = auth.userId;
    client.userName = auth.email;

    client.join(`user:${client.userId}`);

    const unreadCount = await this.notificationsService.countUnread(
      client.userId,
    );
    client.emit('notifications:count', unreadCount);
  }

  async sendNotification(
    userId: number,
    notification: {
      id: number;
      type: string;
      title: string;
      message: string;

      data: any;
      read: boolean;
      createdAt: Date;
    },
  ) {
    this.server.to(`user:${userId}`).emit('notification', notification);
    const count = await this.notificationsService.countUnread(userId);
    this.server.to(`user:${userId}`).emit('notifications:count', count);
  }
}
