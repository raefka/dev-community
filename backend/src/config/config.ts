export default () => ({
  jwt: {
    secret: process.env.JWT_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '1h',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  backendUrl: process.env.BACKEND_URL || 'http://localhost:4000',
  cookie: {
    accessTokenName: 'access_token',
    refreshTokenName: 'refresh_token',
    secure:
      process.env.COOKIE_SECURE === 'true' ||
      process.env.NODE_ENV === 'production',
    sameSite: (process.env.COOKIE_SAMESITE || 'lax') as
      | 'lax'
      | 'strict'
      | 'none',
    domain: process.env.COOKIE_DOMAIN || undefined,
    accessTokenMaxAge: 60 * 60 * 1000,
    refreshTokenMaxAge: 7 * 24 * 60 * 60 * 1000,
  },
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || '',
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
    reservationWindowMinutes: Number(
      process.env.BOOKING_RESERVATION_WINDOW_MINUTES || 30,
    ),
    cleanupIntervalMinutes: Number(process.env.CLEANUP_INTERVAL_MINUTES || 5),
  },
  ai: {
    googleApiKey: process.env.GOOGLE_API_KEY || '',
    googleModel: process.env.GOOGLE_AI_MODEL || 'gemini-2.0-flash',
  },
});
