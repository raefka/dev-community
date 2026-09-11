import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateChannelDto } from './dtos/create-channel.dto';
import { UpdateChannelDto } from './dtos/update-channel.dto';

@Injectable()
export class ChannelsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateChannelDto) {
    const existing = await this.prisma.channel.findUnique({
      where: { name: dto.name },
    });
    if (existing) {
      throw new ConflictException('Channel name already exists');
    }

    const channel = await this.prisma.channel.create({
      data: {
        name: dto.name,
        description: dto.description,
      },
    });

    await this.prisma.channelMember.create({
      data: {
        channelId: channel.id,
        userId: dto.userId,
      },
    });

    return this.prisma.channel.findUnique({
      where: { id: channel.id },
      include: {
        members: { include: { user: true } },
        _count: { select: { messages: true } },
      },
    });
  }

  async findAll() {
    return this.prisma.channel.findMany({
      include: {
        members: { include: { user: true } },
        _count: { select: { messages: true } },
      },
    });
  }

  async findOne(id: number) {
    const channel = await this.prisma.channel.findUnique({
      where: { id },
      include: {
        members: { include: { user: true } },
        messages: {
          include: { user: true },
          orderBy: { createdAt: 'asc' },
        },
        _count: { select: { messages: true } },
      },
    });

    if (!channel) {
      throw new NotFoundException('Channel not found');
    }

    return channel;
  }

  async update(id: number, dto: UpdateChannelDto) {
    await this.findOne(id);
    return this.prisma.channel.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.channel.delete({ where: { id } });
  }

  async joinChannel(channelId: number, userId: number) {
    await this.findOne(channelId);

    const existing = await this.prisma.channelMember.findUnique({
      where: { channelId_userId: { channelId, userId } },
    });

    if (existing) {
      throw new ConflictException('User is already a member of this channel');
    }

    return this.prisma.channelMember.create({
      data: { channelId, userId },
      include: { user: true },
    });
  }

  async leaveChannel(channelId: number, userId: number) {
    const member = await this.prisma.channelMember.findUnique({
      where: { channelId_userId: { channelId, userId } },
    });

    if (!member) {
      throw new NotFoundException('User is not a member of this channel');
    }

    return this.prisma.channelMember.delete({
      where: { channelId_userId: { channelId, userId } },
    });
  }

  async getMessages(channelId: number) {
    await this.findOne(channelId);
    return this.prisma.message.findMany({
      where: { channelId },
      include: { user: true },
      orderBy: { createdAt: 'asc' },
    });
  }
}
