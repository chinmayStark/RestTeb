# Setup guide

Local development setup for RestTab (Vibethon).

## Requirements

- **Node.js** `>= 24`
- **pnpm** `11.25.0` (repo uses `packageManager` field; Corepack is fine)
- **PostgreSQL** running locally (or a reachable Postgres URL)

## 1. Install dependencies

From the repo root:

```sh
pnpm install
```

## 2. Environment files

Copy each example and edit values. `AUTH_SECRET` and `INTERNAL_EMIT_SECRET` must match across web and server.

### `packages/database/.env`

```sh
cp packages/database/.env.example packages/database/.env
```

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/vibethon?schema=public"
```

Create the database if needed:

```sh
createdb vibethon
# or via psql: CREATE DATABASE vibethon;
```

### `apps/web/.env`

```sh
cp apps/web/.env.example apps/web/.env
```

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/vibethon?schema=public"
AUTH_SECRET="generate-with-openssl-rand-base64-32"
AUTH_URL="http://localhost:3000"
EXPRESS_URL="http://localhost:4000"
INTERNAL_EMIT_SECRET="dev-emit-secret"
NEXT_PUBLIC_SOCKET_URL="http://localhost:4000"
```

Generate a secret (optional but recommended):

```sh
openssl rand -base64 32
```

### `apps/server/.env`

```sh
cp apps/server/.env.example apps/server/.env
```

```env
PORT=4000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:3000
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/vibethon?schema=public"
AUTH_SECRET="same-value-as-web-AUTH_SECRET"
INTERNAL_EMIT_SECRET="dev-emit-secret"
```

| Variable | Used by | Purpose |
|----------|---------|---------|
| `DATABASE_URL` | database, web, server | Postgres connection |
| `AUTH_SECRET` | web, server | NextAuth JWT + socket token verify |
| `AUTH_URL` | web | NextAuth base URL |
| `EXPRESS_URL` | web | Server URL for internal emit |
| `NEXT_PUBLIC_SOCKET_URL` | web (browser) | Socket.IO client URL |
| `INTERNAL_EMIT_SECRET` | web, server | Protects internal emit API |
| `CLIENT_ORIGIN` | server | CORS origin for the web app |
| `PORT` | server | Socket server port (default `4000`) |

## 3. Database

Generate the Prisma client, push the schema, apply SQL constraints, then seed:

```sh
pnpm --filter @repo/database generate
pnpm --filter @repo/database db:push
pnpm --filter @repo/database db:constraints
pnpm --filter @repo/database db:seed
```

**Why each step**

- `generate` — builds the client under `packages/database/src/generated` (gitignored; required after clone)
- `db:push` — syncs Prisma models to Postgres (dev-friendly; no migration history required for local)
- `db:constraints` — applies exclusion / uniqueness rules (e.g. no overlapping active booking slots)
- `db:seed` — demo restaurant, floor layout, staff, customers

## 4. Run the apps

```sh
pnpm dev
```

Turborepo starts:

- **Web** → http://localhost:3000  
- **Server** → http://localhost:4000 (`/api/v1/health`)

## 5. Log in

All seeded passwords: **`password123`**

| Role | Email | Suggested start |
|------|--------|-----------------|
| Customer | `customer1@vibethon.test` | `/restaurants` |
| Customer | `customer2@vibethon.test` | `/restaurants` |
| Manager | `manager@vibethon.test` | `/manager` → Open designer |
| Owner | `owner@vibethon.test` | `/manager` |
| Waiter | `waiter@vibethon.test` | `/waiter` |

Floor-plan designer (manager/owner):

`/dashboard/restaurants/00000000-0000-4000-8000-000000000001/floor-plan`

## Common commands

```sh
# Re-seed after wiping or changing seed data
pnpm --filter @repo/database db:seed

# Typecheck
pnpm check-types
pnpm --filter @repo/database check-types
pnpm --filter web check-types

# Domain service tests
pnpm --filter @repo/database test

# Prisma Studio
pnpm --filter @repo/database studio
```

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| `DATABASE_URL is not set` | Ensure `.env` exists in `packages/database` (and web/server as needed) |
| Prisma client missing / import errors | Run `pnpm --filter @repo/database generate` |
| Socket connect fails | Check `NEXT_PUBLIC_SOCKET_URL`, server is up, and `AUTH_SECRET` matches |
| Emits / live updates missing | Match `INTERNAL_EMIT_SECRET`; check `EXPRESS_URL` |
| Auth / socket JWT errors | Same `AUTH_SECRET` in web and server |
| Booking overlap not enforced | Run `pnpm --filter @repo/database db:constraints` |
| Port already in use | Stop other processes on `3000` / `4000`, or change `PORT` |

## Project layout (short)

```
apps/web          Next.js UI + REST (/api/*)
apps/server       Express + Socket.IO + internal emit
packages/database Prisma schema, client, domain services
```

See [README.md](./README.md) for product overview and architecture.
