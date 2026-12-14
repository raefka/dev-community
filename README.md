# Dev Community

A community platform for developers to discover and host events, showcase personal projects, chat in real time, and get AI-powered feedback on their CV.

## Features

- **Authentication** — email/password sign-up & login, Google OAuth, JWT stored in HttpOnly cookies with refresh-token rotation.
- **Events & bookings** — create, edit, and delete events; browse/filter events; book a seat with transactional capacity checks (no overbooking); confirmation email on booking.
- **Projects showcase** — publish personal projects (repo/demo links, tech stack, features, image), browse and comment on them.
- **Real-time chat** — public channels with live messages, join/leave notifications, and persisted message history.
- **Notifications** — persisted notifications delivered in real time over WebSockets for event updates, bookings, and new messages.
- **CV analysis** — upload a PDF CV and get a structured analysis (score, strengths, weaknesses, skills, recommendations) powered by Google Gemini via LangChain, with analysis history.
- **Telegram bot** — link a Telegram account and query profile, events, bookings, and notifications from the bot.
- **Admin dashboard** — stats, user role management, and moderation of users, events, and projects.
- **Internationalization** — English, French, and Arabic (`/en`, `/fr`, `/ar`).

## Tech stack

| Layer    | Technologies |
| -------- | ------------ |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/Base UI, Zustand, socket.io-client, React Hook Form + Zod, Resend, Cloudinary upload widget |
| Backend  | NestJS 11, Prisma 7 (PostgreSQL), JWT + Passport (Google OAuth), Socket.IO, LangChain + Google Gemini, Telegraf, pdf-parse, bcrypt |

## Project structure

```
.
├── backend/                  # NestJS API (REST + WebSockets)
│   ├── prisma/               # Prisma schema, migrations, utility scripts
│   └── src/
│       ├── admin/            # Admin endpoints
│       ├── ai/               # Gemini agent & CV analysis schema
│       ├── auth/             # Login/signup, Google OAuth, cookies, socket auth
│       ├── booking/          # Event bookings & seat capacity
│       ├── channels/         # Chat channels & membership
│       ├── chat/             # Chat WebSocket gateway
│       ├── cv/               # CV upload, parsing, analysis history
│       ├── events/           # Events CRUD
│       ├── notifications/    # Notifications REST + WebSocket gateway
│       ├── projects/         # Projects & comments
│       ├── telegram/         # Telegram bot
│       └── users/            # Profile endpoints & guards
└── frontend/                 # Next.js app
    ├── app/                  # Routes ([lang] locale prefix) & UI components
    ├── components/ui/        # Shared UI primitives
    ├── features/             # Feature folders (events, projects, chat, cv, admin, auth…)
    ├── lib/                  # API client & i18n dictionaries
    └── store/                # Zustand stores
```

## Getting started

### Prerequisites

- Node.js 20+
- PostgreSQL database
- (Optional) Google OAuth credentials, Telegram bot token, Google AI API key, Resend API key, Cloudinary account

### 1. Backend

```bash
cd backend
npm install
```

Create `backend/.env` (see `backend/README.md` for the full list of variables):

```env
DATABASE_URL=postgresql://user:password@localhost:5432/dev_community
PORT=4000
JWT_SECRET=change-me
JWT_REFRESH_SECRET=change-me-too
FRONTEND_URL=http://localhost:3000
```

Apply the database schema and start the API:

```bash
npx prisma migrate deploy    # or: npx prisma migrate dev
npm run start:dev            # http://localhost:4000
```

Optionally promote a user to admin after signing up:

```bash
npm run make:admin -- user@example.com
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                  # http://localhost:3000
```

Defaults point to `http://localhost:4000` for the API and `localhost:3002` / `localhost:5002` for the chat and notification WebSockets. Override them in `frontend/.env` if needed — see `frontend/README.md`.

## Service ports

| Service                    | Default |
| -------------------------- | ------- |
| Frontend (Next.js)         | 3000    |
| Backend HTTP API           | 4000    |
| Chat WebSocket gateway     | 3002    |
| Notifications WebSocket    | 5002    |

## Main API routes

| Area          | Base route        |
| ------------- | ----------------- |
| Auth          | `/auth`           |
| Users         | `/users`          |
| Events        | `/events`         |
| Bookings      | `/booking`        |
| Projects      | `/projects`       |
| Channels/Chat | `/channels`       |
| Notifications | `/notifications`  |
| CV analysis   | `/cv`             |
| Telegram      | `/telegram`       |
| Admin         | `/admin`          |

See `backend/README.md` for backend-specific details and `frontend/README.md` for frontend configuration.
