import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Socket } from 'socket.io';

export interface AuthenticatedSocket extends Socket {
  userId?: number;
  userName?: string;
}

export function extractTokenFromCookies(
  client: Socket,
  cookieName: string,
): string | null {
  const cookieHeader = client.handshake.headers.cookie;
  if (!cookieHeader) return null;

  const cookies = cookieHeader
    .split(';')
    .reduce<Record<string, string>>((acc, part) => {
      const idx = part.indexOf('=');
      if (idx === -1) return acc;
      const key = part.slice(0, idx).trim();
      const value = part.slice(idx + 1).trim();
      acc[key] = value;
      return acc;
    }, {});

  return cookies[cookieName] ?? null;
}

export function verifySocketToken(
  client: Socket,
  jwtService: JwtService,
  configService: ConfigService,
): { userId: number; email: string } | null {
  const cookieName =
    configService.get<string>('cookie.accessTokenName') ?? 'access_token';
  const token = extractTokenFromCookies(client, cookieName);

  if (!token) return null;

  try {
    const payload = jwtService.verify<{ sub: number; email: string }>(token, {
      secret: configService.get<string>('jwt.secret'),
    });
    return { userId: payload.sub, email: payload.email };
  } catch {
    return null;
  }
}
