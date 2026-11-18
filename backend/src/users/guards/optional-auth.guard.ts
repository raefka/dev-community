import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';

interface JwtPayload {
  sub: number;
  email: string;
  role?: 'USER' | 'ADMIN';
}

interface RequestWithUser extends Request {
  user?: JwtPayload;
}

@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const token = this.extractTokenFromRequest(request);

    if (!token) {
      return true;
    }

    try {
      request.user = this.jwtService.verify<JwtPayload>(token, {
        secret: this.configService.get<string>('jwt.secret'),
      });
    } catch {
      request.user = undefined;
    }

    return true;
  }

  private extractTokenFromRequest(request: Request): string | undefined {
    return (request.cookies as Record<string, string> | undefined)?.[
      this.configService.get<string>('cookie.accessTokenName') ?? 'access_token'
    ];
  }
}
