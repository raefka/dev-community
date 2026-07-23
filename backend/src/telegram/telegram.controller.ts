import { Controller, Post, UseGuards, Req } from '@nestjs/common';
import { TelegramService } from './telegram.service';
import { AuthGuard } from 'src/users/guards/auth.guard';

@Controller('telegram')
export class TelegramController {
  constructor(private readonly telegramService: TelegramService) {}

  @UseGuards(AuthGuard)
  @Post('link-token')
  async generateLinkToken(@Req() req: any) {
    const userId = req.user.sub;
    const token = await this.telegramService.generateLinkToken(userId);
    return { token };
  }
}
