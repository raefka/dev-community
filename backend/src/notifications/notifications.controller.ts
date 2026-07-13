import {
  Controller,
  Get,
  Param,
  Patch,
  ParseIntPipe,
  Post,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
    private readonly jwtService: JwtService,
  ) {}

  private getUserIdFromToken(authHeader: string): number {
    if (!authHeader) throw new UnauthorizedException('No token provided');
    const token = authHeader.split(' ')[1];
    try {
      const payload = this.jwtService.verify(token, { secret: process.env.JWT_SECRET });
      return payload.sub;
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }

  @Get()
  async findAll(@Headers('authorization') auth: string) {
    const userId = this.getUserIdFromToken(auth);
    return this.notificationsService.findByUser(userId);
  }

  @Get('unread/count')
  async unreadCount(@Headers('authorization') auth: string) {
    const userId = this.getUserIdFromToken(auth);
    const count = await this.notificationsService.countUnread(userId);
    return { count };
  }

  @Patch(':id/read')
  async markRead(
    @Param('id', ParseIntPipe) id: number,
    @Headers('authorization') auth: string,
  ) {
    const userId = this.getUserIdFromToken(auth);
    return this.notificationsService.markRead(id, userId);
  }

  @Post('read-all')
  async markAllRead(@Headers('authorization') auth: string) {
    const userId = this.getUserIdFromToken(auth);
    return this.notificationsService.markAllRead(userId);
  }
}
