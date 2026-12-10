# Renage

Renage is a cross-platform subscription management app built with Expo/React Native and a NestJS API. It helps users track recurring subscriptions, understand monthly costs, see upcoming renewals, and manage their account.

## Implemented highlights

### Authentication and account security

- Sign-up with six-digit email verification and resend cooldowns.
- Login with short-lived JWT access tokens and rotating refresh tokens.
- Refresh-token reuse detection that revokes the affected token family.
- Forgot-password and password-reset flows with expiring verification codes.
- Profile updates, password changes, and verified email changes.
- Secure token storage with Expo SecureStore.
- Automatic access-token refresh and session-expiry handling in the mobile API client.
- Global JWT protection on the API, with explicitly public authentication routes.

### Subscription management

- Create, list, view, update, and delete subscriptions.
- Search subscriptions by name, category, or plan.
- Track billing frequency, status, currency, category, color, icon, payment method, and renewal dates.
- Display upcoming renewals for the next seven days.
- Calculate normalized monthly spend by currency for monthly and yearly subscriptions.
- Subscription creation and upcoming-renewal views connected to the live API.

### Mobile experience and insights

- Expo Router navigation with authenticated and public route groups.
- Native tab navigation for the dashboard, subscriptions, insights, and settings.
- React Query for server state, caching, and query invalidation.
- Zustand for authenticated-user state.
- NativeWind/Tailwind styling with custom typography and theme tokens.
- Weekly upcoming-spending chart with currency-specific series.
- Form validation with React Hook Form and Zod.
- Shared loading, error, and API error presentation.

### Backend infrastructure

- NestJS API with JWT, Passport, TypeORM, and PostgreSQL.
- Environment validation at application startup.
- TypeORM migrations and subscription seed script.
- Redis-backed BullMQ mail jobs with retries and failure logging.
- SMTP email delivery for registration, email-change, and password-reset codes.
- Request throttling for verification and password-reset endpoints.
- NestJS Observe integration prepared in the application module.

## Technology stack

| Area | Technology |
| --- | --- |
| Mobile | Expo SDK, React Native, Expo Router |
| UI/state | NativeWind, React Query, Zustand, React Hook Form, Zod |
| API | NestJS, Passport, JWT, class-validator |
| Data | PostgreSQL, TypeORM |
| Background jobs | Redis, BullMQ |
| Email | SMTP through NestJS Mailer |

## Project layout

```text
app/                    Expo Router screens and route groups
components/             Reusable mobile UI and forms
constants/             Theme, icon, image, and seed constants
libs/                  Secure token storage and shared utilities
schema/                Zod validation schemas
services/              Axios client and subscription API helpers
store/                 Zustand authentication store
api/src/auth/           Authentication, verification, and token rotation
api/src/subscription/  Subscription resource and calculations
api/src/users/         User profile and account persistence
api/src/mail/          Redis queue producer, processor, and SMTP delivery
api/src/db/            TypeORM configuration, migrations, and seed script
```

## Getting started

### Prerequisites

- Node.js 20 or newer
- pnpm
- PostgreSQL
- Redis
- An SMTP account for verification emails

### Install dependencies

From the repository root:

```bash
pnpm install
```

### Configure the API

Create `api/.env` with the variables required by `api/src/env.validation.ts`:

```dotenv
NODE_ENV=development
PORT=3000

JWT_SECRET=replace-with-a-long-random-secret
EMAIL_SECRET=replace-with-a-different-long-random-secret

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=renage

MAIL_HOST=smtp.example.com
MAIL_PORT=587
MAIL_USER=mailer@example.com
MAIL_PASS=replace-with-smtp-password
MAIL_FROM=Renage <mailer@example.com>
SENDER_EMAIL=mailer@example.com
ADMIN_EMAIL=admin@example.com

REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=replace-with-redis-password
REDIS_TLS=false

RESEND_API_KEY=required-by-current-env-validation
```

The API currently validates every listed variable at startup. `RESEND_API_KEY` is part of the validation schema even though email delivery currently uses the configured SMTP transport.

Start Redis with the included compose file:

```bash
cd api
docker compose up -d redis
```

Run database migrations:

```bash
pnpm --dir api migration:run
```

Optionally seed subscription data:

```bash
pnpm --dir api seed:subscriptions
```

The seed script currently targets a fixed development user ID, so review it before using it outside a local development database.

### Configure the mobile app

Create `.env` in the repository root:

```dotenv
EXPO_PUBLIC_API_URL=http://localhost:3000
```

For a physical device, replace `localhost` with the development computer's LAN IP address.

### Run the project

Start the API:

```bash
pnpm --dir api start:dev
```

In a second terminal, start Expo:

```bash
pnpm start
```

You can then launch the app with Expo's Android, iOS, or web options.

## Useful commands

```bash
# Mobile
pnpm start
pnpm android
pnpm ios
pnpm web
pnpm lint

# API
pnpm --dir api start:dev
pnpm --dir api build
pnpm --dir api test
pnpm --dir api test:e2e
pnpm --dir api lint
pnpm --dir api migration:generate
pnpm --dir api migration:run
pnpm --dir api migration:revert
pnpm --dir api seed:subscriptions
```

## Notes

- The API is protected by a global JWT guard; routes that are intended to be public use the `@Public()` decorator.
- Access tokens expire after 15 minutes. The mobile client refreshes them automatically when it receives a `401`.
- Refresh tokens are stored as hashes, rotated on use, and rejected if reuse is detected.
- TypeORM synchronization is disabled; apply migrations when changing database entities.
