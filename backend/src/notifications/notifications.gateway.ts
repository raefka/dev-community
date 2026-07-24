import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { OnGatewayConnection } from '@nestjs/websockets';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from './notifications.service';

interface AuthenticatedSocket extends Socket {
  userId?: number;
  userName?: string;
}

@WebSocketGateway(5002, {
  cors: { origin: '*' },
  namespace: '/notifications',
})
export class NotificationsGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token = client.handshake.auth?.token || client.handshake.query?.token;
      if (!token) {
        client.emit('error', 'Authentication required');
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token as string, {
        secret: process.env.JWT_SECRET,
      });

      const userId = payload.sub as number;
      client.userId = userId;
      client.userName = payload.email;

      client.join(`user:${userId}`);

      const unreadCount = await this.notificationsService.countUnread(userId);
      client.emit('notifications:count', unreadCount);
    } catch {
      client.emit('error', 'Invalid token');
      client.disconnect();
    }
  }

  async sendNotification(userId: number, notification: {
    id: number;
    type: string;
    title: string;
    message: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: any;
    read: boolean;
    createdAt: Date;
  }) {
    this.server.to(`user:${userId}`).emit('notification', notification);
    const count = await this.notificationsService.countUnread(userId);
    this.server.to(`user:${userId}`).emit('notifications:count', count);
  }
}
