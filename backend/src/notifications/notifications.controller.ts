import {
  Controller,
  Get,
  Param,
  Patch,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { AuthGuard } from '../users/guards/auth.guard';
import type { Request } from 'express';

@Controller('notifications')
@UseGuards(AuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  private getUserId(request: Request): number {
    return (request.user as { sub: number }).sub;
  }

  @Get()
  async findAll(@Req() request: Request) {
    return this.notificationsService.findByUser(this.getUserId(request));
  }

  @Get('unread/count')
  async unreadCount(@Req() request: Request) {
    const count = await this.notificationsService.countUnread(
      this.getUserId(request),
    );
    return { count };
  }

  @Patch(':id/read')
  async markRead(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: Request,
  ) {
    return this.notificationsService.markRead(id, this.getUserId(request));
  }

  @Post('read-all')
  async markAllRead(@Req() request: Request) {
    return this.notificationsService.markAllRead(this.getUserId(request));
  }
}
