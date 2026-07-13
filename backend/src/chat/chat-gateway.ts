import { UsePipes, ValidationPipe } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import { Socket, Server } from 'socket.io';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';

interface AuthenticatedSocket extends Socket {
  userId?: number;
  userName?: string;
}

@WebSocketGateway(3002, {
  cors: { origin: '*' },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
    private readonly notificationsGateway: NotificationsGateway,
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

      client.userId = payload.sub;
      client.userName = payload.email;

      console.log(`User ${client.userName} (${client.userId}) connected`);

      const channels = await this.prisma.channelMember.findMany({
        where: { userId: client.userId },
        include: { channel: true },
      });

      for (const member of channels) {
        client.join(`channel:${member.channelId}`);
      }

      client.emit('connected', {
        userId: client.userId,
        userName: client.userName,
        channels: channels.map((c) => c.channelId),
      });
    } catch {
      client.emit('error', 'Invalid token');
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    if (client.userName) {
      console.log(`User ${client.userName} (${client.userId}) disconnected`);
    }
  }

  @SubscribeMessage('join-channel')
  async handleJoinChannel(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { channelId: number },
  ) {
    if (!client.userId) return;

    const membership = await this.prisma.channelMember.findUnique({
      where: { channelId_userId: { channelId: data.channelId, userId: client.userId } },
    });

    if (!membership) {
      client.emit('error', 'You are not a member of this channel');
      return;
    }

    client.join(`channel:${data.channelId}`);
    client.emit('joined-channel', { channelId: data.channelId });

    this.server.to(`channel:${data.channelId}`).emit('user-online', {
      channelId: data.channelId,
      userId: client.userId,
      userName: client.userName,
    });
  }

  @SubscribeMessage('leave-channel')
  handleLeaveChannel(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { channelId: number },
  ) {
    client.leave(`channel:${data.channelId}`);
    this.server.to(`channel:${data.channelId}`).emit('user-offline', {
      channelId: data.channelId,
      userId: client.userId,
    });
  }

  @SubscribeMessage('send-message')
  async handleMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { channelId: number; content: string },
  ) {
    if (!client.userId) return;

    const membership = await this.prisma.channelMember.findUnique({
      where: { channelId_userId: { channelId: data.channelId, userId: client.userId } },
    });

    if (!membership) {
      client.emit('error', 'You are not a member of this channel');
      return;
    }

    const message = await this.prisma.message.create({
      data: {
        content: data.content,
        channelId: data.channelId,
        userId: client.userId,
      },
      include: { user: true },
    });

    this.server.to(`channel:${data.channelId}`).emit('new-message', message);

    const channel = await this.prisma.channel.findUnique({
      where: { id: data.channelId },
      include: { members: true },
    });

    if (channel) {
      const otherMemberIds = channel.members
        .filter((m) => m.userId !== client.userId)
        .map((m) => m.userId);

      for (const memberId of otherMemberIds) {
        const notification = await this.notificationsService.create({
          userId: memberId,
          type: 'NEW_MESSAGE',
          title: `New message in #${channel.name}`,
          message: `${client.userName}: ${data.content.slice(0, 100)}${data.content.length > 100 ? '...' : ''}`,
          data: { channelId: data.channelId, messageId: message.id },
        });

        await this.notificationsGateway.sendNotification(memberId, notification);
      }
    }
  }
}
