# Dev Community — Frontend

Next.js 16 (App Router) + React 19 + Tailwind CSS v4 frontend for the Dev Community platform.

## Features

- Localized routes under `/en`, `/fr`, and `/ar` with a language switcher and RTL support for Arabic.
- Auth pages (login/signup + Google sign-in) with Zustand stores and HttpOnly cookie sessions.
- Events listing/detail, event creation & editing with Cloudinary image upload, and seat booking with confirmation email (Resend).
- Projects listing/detail with project creation/editing and comments.
- Real-time chat (Socket.IO) and in-app notifications.
- CV analyzer with upload, score/skills/strengths/weaknesses/recommendations views, and analysis history.
- Admin dashboard for stats, users, events, and projects.
- Route protection via `proxy.ts`: redirects to the default locale, guards protected routes, refreshes expired access tokens, and restricts `/admin` to admins.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run dev      # development server
npm run build    # production build
npm run start    # serve production build
npm run lint     # run ESLint
```

## Environment variables

Create `frontend/.env` (never commit it). All values have sensible localhost defaults where applicable:

```env
# Backend used by proxy.ts for token refresh (server-side)
BACKEND_URL=http://localhost:4000

# API & WebSocket endpoints exposed to the browser (defaults shown)
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_CHAT_WS_URL=http://localhost:3002
NEXT_PUBLIC_NOTIFICATIONS_WS_URL=http://localhost:5002

# Cookie domain when frontend/backend share a parent domain (optional)
COOKIE_DOMAIN=

# Cloudinary upload widget (event/project images)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
NEXT_PUBLIC_CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Resend email (booking confirmation)
RESEND_API_KEY=
RESEND_FROM_EMAIL=onboarding@resend.dev
```

## Structure

```
app/
  [lang]/                # Localized routes
    (auth)/login|signup
    (pages)/             # events, projects, chat, cv, profile, admin, addevent, addproject, ...
  api/send-booking-email # Resend email route handler
  components/            # App-level components (navbar, notifications, toast, auth provider)
components/ui/           # Shared UI primitives (Tailwind/shadcn-style)
features/                # Feature modules with components, hooks, services, types
lib/                     # API client, i18n dictionaries/providers
store/                   # Zustand auth & user stores
proxy.ts                 # Next.js proxy: locale routing, auth/admin guards, token refresh
```

## Notes

- API requests go through `lib/api.ts`, which transparently refreshes the access token on `401` and retries once.
- The auth cookies (`access_token`, `refresh_token`) are HttpOnly and managed by the backend; the frontend only reads/forwards them in `proxy.ts`.
