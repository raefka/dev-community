import { Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { SignupDto } from './dtos/signup.dto';
import { LoginDto } from './dtos/login.dto';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {}

  @Post('signup')
  async signUp(@Body() signupData: SignupDto) {
    return this.authService.create(signupData);
  }

  @Post('login')
  async login(@Res() response: Response,@Body() loginData: LoginDto) {
    const tokens = await this.authService.login(loginData);

    response.cookie(
    "access_token",
    tokens.accessToken,
    {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 1000 * 60 * 60
    }
  );

  response.cookie(
    "refresh_token",
    tokens.refreshToken,
    {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 1000 * 60 * 60 * 24 * 7
    }
  );

  return response.json({
    message: "Logged in"
  });
  }

  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth() {}

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Req() req: Request, @Res() res: Response) {
    const user = req.user as { id: number; email: string };
    const tokens = await this.authService.generateUserTokens(user.id, user.email);
    const frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3001';
    return res.redirect(
      `${frontendUrl}/chat?accessToken=${tokens.accessToken}&refreshToken=${tokens.refreshToken}`,
    );
  }
}
