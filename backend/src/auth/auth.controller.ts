import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard as PassportAuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { SignupDto } from './dtos/signup.dto';
import { LoginDto } from './dtos/login.dto';
import { ConfigService } from '@nestjs/config';
import { AuthGuard } from '../users/guards/auth.guard';
import {
  accessCookieOptions,
  clearCookieOptions,
  refreshCookieOptions,
} from './cookie-options';
import type { Request, Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {}

  private get accessTokenName(): string {
    return (
      this.configService.get<string>('cookie.accessTokenName') ?? 'access_token'
    );
  }

  private get refreshTokenName(): string {
    return (
      this.configService.get<string>('cookie.refreshTokenName') ??
      'refresh_token'
    );
  }

  private setAuthCookies(
    response: Response,
    tokens: { accessToken: string; refreshToken: string },
  ) {
    response.cookie(this.accessTokenName, tokens.accessToken, {
      ...accessCookieOptions(this.configService),
    });

    response.cookie(this.refreshTokenName, tokens.refreshToken, {
      ...refreshCookieOptions(this.configService),
    });
  }

  private clearAuthCookies(response: Response) {
    response.clearCookie(this.accessTokenName, {
      ...clearCookieOptions(this.configService),
    });
    response.clearCookie(this.refreshTokenName, {
      ...clearCookieOptions(this.configService),
    });
  }

  @Post('signup')
  async signUp(@Body() signupData: SignupDto) {
    return this.authService.create(signupData);
  }

  @Post('login')
  async login(
    @Res({ passthrough: true }) response: Response,
    @Body() loginData: LoginDto,
  ) {
    const { user, ...tokens } = await this.authService.login(loginData);

    this.setAuthCookies(response, tokens);

    return {
      message: 'Logged in',
      user,
    };
  }

  @Post('refresh')
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const cookies = request.cookies as Record<string, string> | undefined;
    const refreshToken = cookies?.[this.refreshTokenName];

    if (!refreshToken) {
      throw new UnauthorizedException('No refresh token provided');
    }

    try {
      const tokens = await this.authService.refreshTokens(refreshToken);
      this.setAuthCookies(response, tokens);

      return { message: 'Tokens refreshed' };
    } catch (error) {
      this.clearAuthCookies(response);
      throw error;
    }
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async me(@Req() request: Request) {
    const userId = (request.user as { sub: number }).sub;
    const user = await this.authService.findById(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  @Post('logout')
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const cookies = request.cookies as Record<string, string> | undefined;
    const refreshToken = cookies?.[this.refreshTokenName];

    if (refreshToken) {
      try {
        await this.authService.revokeRefreshToken(refreshToken);
      } catch {}
    }

    this.clearAuthCookies(response);

    return { message: 'Logged out' };
  }

  @Get('google')
  @UseGuards(PassportAuthGuard('google'))
  async googleAuth() {}

  @Get('google/callback')
  @UseGuards(PassportAuthGuard('google'))
  async googleAuthRedirect(@Req() req: Request, @Res() res: Response) {
    const user = req.user as {
      id: number;
      email: string;
      role: 'USER' | 'ADMIN';
    };
    const tokens = await this.authService.generateUserTokens(
      user.id,
      user.email,
      user.role,
    );
    this.setAuthCookies(res, tokens);
    const frontendUrl =
      this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3000';
    const destination = user.role === 'ADMIN' ? '/admin' : '/chat';
    return res.redirect(`${frontendUrl}${destination}`);
  }
}
