import { ConfigService } from '@nestjs/config';
import type { CookieOptions } from 'express';

function baseOptions(
  configService: ConfigService,
): Omit<CookieOptions, 'maxAge'> {
  return {
    httpOnly: true,
    secure: configService.get<boolean>('cookie.secure'),
    sameSite: configService.get<'lax' | 'strict' | 'none'>('cookie.sameSite'),
    domain: configService.get<string | undefined>('cookie.domain'),
    path: '/',
  };
}

export function accessCookieOptions(
  configService: ConfigService,
): CookieOptions {
  return {
    ...baseOptions(configService),
    maxAge: configService.get<number>('cookie.accessTokenMaxAge'),
  };
}

export function refreshCookieOptions(
  configService: ConfigService,
): CookieOptions {
  return {
    ...baseOptions(configService),
    maxAge: configService.get<number>('cookie.refreshTokenMaxAge'),
  };
}

export function clearCookieOptions(
  configService: ConfigService,
): Omit<CookieOptions, 'maxAge'> {
  return baseOptions(configService);
}
