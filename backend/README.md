# Dev Community — Backend

NestJS REST + WebSocket API for the Dev Community platform, backed by PostgreSQL via Prisma.

## Modules

| Module | Responsibility |
| ------ | -------------- |
| `auth` | Signup/login, JWT cookies with refresh rotation, Google OAuth, socket token verification |
| `users` | User profiles, update/delete, `AuthGuard` / `AdminGuard` / `OptionalAuthGuard` |
| `events` | Events CRUD (create, list, detail, update, delete) |
| `booking` | Event bookings with transactional seat-capacity enforcement |
| `projects` | Project showcase and comments |
| `channels` / `chat` | Chat channels/membership and Socket.IO chat gateway |
| `notifications` | Persisted notifications, REST endpoints, and Socket.IO notification gateway |
| `cv` / `ai` | PDF CV upload + parsing and Gemini-powered structured analysis with history |
| `telegram` | Telegram bot for account linking and querying profile/events/bookings/notifications |
| `admin` | Dashboard stats and admin management of users, events, and projects |

## Environment variables

Create `backend/.env` (never commit it):

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dev_community
PORT=4000

# JWT (required)
JWT_SECRET=your-secret
JWT_REFRESH_SECRET=your-refresh-secret
JWT_ACCESS_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# URLs
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:4000

# Cookies (optional)
COOKIE_SECURE=false
COOKIE_SAMESITE=lax
COOKIE_DOMAIN=

# Google OAuth (optional)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:4000/auth/google/callback

# AI / CV analysis
GOOGLE_API_KEY=
GOOGLE_AI_MODEL=gemini-2.0-flash

# Telegram bot (optional)
TELEGRAM_BOT_TOKEN=
```

## Setup

```bash
npm install
npx prisma migrate deploy   # apply migrations to the database
npm run start:dev           # http://localhost:4000
```

WebSocket gateways listen on separate ports: chat on `3002` and notifications on `5002`.

## Scripts

```bash
npm run start          # start the app
npm run start:dev      # watch mode
npm run start:debug    # debug + watch
npm run start:prod     # run compiled build (node dist/main)
npm run build          # compile with Nest
npm run format         # format with Prettier
npm run lint           # lint (auto-fix)
npm run test           # unit tests
npm run test:watch     # unit tests in watch mode
npm run test:cov       # coverage
npm run test:e2e       # e2e tests
npm run make:admin -- user@example.com   # promote a user to ADMIN
```

Seed notifications for existing events/bookings:

```bash
npx ts-node prisma/seed-notifications.ts
```

## API overview

All routes are rooted at `http://localhost:4000`. JWT access tokens are read from the `access_token` HttpOnly cookie (set by `/auth/login`, `/auth/signup`, or `/auth/refresh`).

- **Auth**: `POST /auth/signup`, `POST /auth/login`, `POST /auth/refresh`, `GET /auth/me`, `POST /auth/logout`, `GET /auth/google`, `GET /auth/google/callback`
- **Users** (auth): `GET /users`, `GET /users/:id`, `PATCH /users/:id`, `DELETE /users/:id`
- **Events**: `POST /events`, `GET /events`, `GET /events/:id`, `PATCH /events/:id`, `DELETE /events/:id`
- **Booking**: `POST /booking`, `GET /booking`, `GET /booking/:id`, `PATCH /booking/:id`, `DELETE /booking/:id`
- **Projects**: `GET /projects`, `GET /projects/:id`, `POST /projects`, `PATCH /projects/:id`, `DELETE /projects/:id`, `POST /projects/:id/comments`, `DELETE /projects/:id/comments/:commentId`
- **Channels**: `POST /channels`, `GET /channels`, `GET /channels/:id`, `PATCH /channels/:id`, `DELETE /channels/:id`, `POST /channels/:channelId/join`, `POST /channels/:channelId/leave`, `GET /channels/:channelId/messages`
- **Notifications** (auth): `GET /notifications`, `GET /notifications/unread/count`, `PATCH /notifications/:id/read`, `POST /notifications/read-all`
- **CV** (auth): `POST /cv/analyze`, `GET /cv/analyses`, `GET /cv/analyses/:id`
- **Telegram** (auth): `POST /telegram/link-token`
- **Admin** (auth + admin): `GET /admin/stats`, `GET /admin/users`, `PATCH /admin/users/:id/role`, `DELETE /admin/users/:id`, `GET /admin/projects`, `DELETE /admin/projects/:id`, `GET /admin/events`, `DELETE /admin/events/:id`

## WebSocket events

- **Chat** (`ws://localhost:3002`): client emits `join-channel`, `leave-channel`, `send-message`; server emits `connected`, `joined-channel`, `user-online`, `user-offline`, `new-message`, `error`.
- **Notifications** (`ws://localhost:5002`): server emits `notifications:count` and `notification`. Both gateways authenticate using the auth cookies/JWT.

## Database

The Prisma schema lives in `prisma/schema.prisma` and uses PostgreSQL. Models: `User`, `Events`, `Booking`, `Project`, `ProjectComment`, `Channel`, `ChannelMember`, `Message`, `Notification`, `Cv`, `CvAnalysis`, `RefreshToken`.

```bash
npx prisma generate          # regenerate the Prisma client
npx prisma migrate dev       # create/apply migrations in development
npx prisma migrate deploy    # apply migrations in production
npx prisma studio            # inspect data
```
