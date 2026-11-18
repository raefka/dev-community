import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { SignupDto } from './dtos/signup.dto';
import { LoginDto } from './dtos/login.dto';
import bcrypt from 'bcrypt';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import type { JwtSignOptions } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { Role, User } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}
  async create(signupData: SignupDto) {
    const emailInUse = await this.prisma.user.findUnique({
      where: { email: signupData.email },
    });
    if (emailInUse) {
      throw new BadRequestException('Email already in use');
    }
    const hashedPassword = await bcrypt.hash(signupData.password, 10);
    return this.prisma.user.create({
      data: { ...signupData, password: hashedPassword },
    });
  }

  async login(loginData: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: loginData.email },
    });
    if (!user || !user.password) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const isMatch = await bcrypt.compare(loginData.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateUserTokens(
      user.id,
      user.email,
      user.role,
    );
    return {
      ...tokens,
      user: this.sanitizeUser(user),
    };
  }

  private sanitizeUser(user: User) {
    const { password: _password, ...safe } = user;
    return safe;
  }

  async refreshTokens(refreshToken: string) {
    let payload: { sub: number; email: string };

    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { userId: payload.sub },
    });

    if (!storedToken || storedToken.expiryDate < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const isMatch = await bcrypt.compare(refreshToken, storedToken.token);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, role: true },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return this.generateUserTokens(user.id, user.email, user.role);
  }

  async findById(userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    return user ? this.sanitizeUser(user) : null;
  }

  async revokeRefreshToken(refreshToken: string) {
    let payload: { sub: number };

    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
      });
    } catch {
      return;
    }

    await this.prisma.refreshToken.deleteMany({
      where: { userId: payload.sub },
    });
  }

  async generateUserTokens(userId: number, email: string, role: Role = 'USER') {
    const payload = { sub: userId, email, role };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.secret'),
        expiresIn: this.configService.get<string>(
          'jwt.accessExpiresIn',
        ) as JwtSignOptions['expiresIn'],
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
        expiresIn: this.configService.get<string>(
          'jwt.refreshExpiresIn',
        ) as JwtSignOptions['expiresIn'],
      }),
    ]);

    await this.storeRefreshToken(refreshToken, userId);
    return {
      accessToken,
      refreshToken,
    };
  }

  async storeRefreshToken(token: string, userId: number) {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 7);
    const encryptedRefreshToken = await bcrypt.hash(token, 10);

    await this.prisma.refreshToken.upsert({
      where: { userId },
      update: { token: encryptedRefreshToken, expiryDate },
      create: { token: encryptedRefreshToken, userId, expiryDate },
    });
  }

  async findOrCreateGoogleUser(googleData: {
    email: string;
    name: string;
    googleId: string;
  }) {
    let user = await this.prisma.user.findUnique({
      where: { email: googleData.email },
    });

    if (user) {
      if (!user.googleId) {
        user = await this.prisma.user.update({
          where: { id: user.id },
          data: { googleId: googleData.googleId },
        });
      }
      return user;
    }

    return this.prisma.user.create({
      data: {
        email: googleData.email,
        name: googleData.name,
        googleId: googleData.googleId,
      },
    });
  }
}
