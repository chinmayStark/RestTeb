# RestTab (Vibethon)

Restaurant reservation platform: customers book tables; managers design floor plans and run the floor; waiters seat and release guests. Realtime table status updates over Socket.IO.

## Stack

| Layer | Tech |
|-------|------|
| Web app + REST APIs | Next.js 16 (App Router) — `apps/web` |
| Realtime / sockets | Express 5 + Socket.IO — `apps/server` |
| Data & domain logic | Prisma 7 + PostgreSQL — `packages/database` |
| Monorepo | Turborepo + pnpm |

Domain APIs live in Next.js (`/api/*`). The Express server handles Socket.IO and an internal emit bridge only.

## Quick start

Full steps: **[SETUP.md](./SETUP.md)**.

```sh
pnpm install
# configure .env files (see SETUP.md)
pnpm --filter @repo/database generate
pnpm --filter @repo/database db:push
pnpm --filter @repo/database db:constraints
pnpm --filter @repo/database db:seed
pnpm dev
```

- Web: http://localhost:3000  
- Socket server: http://localhost:4000  

## Seed logins

Password for all demo users: `password123`

| Role | Email |
|------|--------|
| Customer | `customer1@vibethon.test` |
| Manager | `manager@vibethon.test` |
| Owner | `owner@vibethon.test` |
| Waiter | `waiter@vibethon.test` |

Demo restaurant: **Demo Bistro** (`00000000-0000-4000-8000-000000000001`) with a seeded **Main Floor** layout.

## Main routes

| Path | Who | Purpose |
|------|-----|---------|
| `/` | Public | RestTab marketing homepage |
| `/login`, `/register` | Public | Auth |
| `/restaurants` | Customer | Browse & book |
| `/reservations` | Customer | My reservations |
| `/dashboard` | Signed-in | Role hub |
| `/manager` | Manager / Owner | Tables, staff, floor overview |
| `/dashboard/restaurants/[id]/floor-plan` | Manager / Owner | Interactive floor-plan designer |
| `/waiter` | Waiter+ | Seat / release tables |

## Architecture notes

- **Auth**: NextAuth credentials (email + `passwordHash`). No Google OAuth.
- **Realtime**: Client gets a JWT from `GET /api/socket-token`, connects to Express. Rooms: `restaurant:{id}`, `:staff`, `:managers`.
- **Emits**: Next.js posts to Express `POST /api/v1/internal/emit` with `INTERNAL_EMIT_SECRET`.
- **Floor plans**: `RestaurantFloor` + `FloorPlanElement`; tables store layout fields. Save uses optimistic concurrency (`version` / `expectedVersion`). Editor uses Three.js + React Three Fiber + Zustand.

## Useful scripts

```sh
pnpm dev                                          # web + server
pnpm build                                        # turbo build
pnpm check-types                                  # typecheck all
pnpm --filter @repo/database generate             # Prisma client
pnpm --filter @repo/database db:push              # sync schema
pnpm --filter @repo/database db:constraints       # exclusion / unique constraints
pnpm --filter @repo/database db:seed              # demo data
pnpm --filter @repo/database test                 # domain service tests
```

## Packages

- `apps/web` — UI + REST
- `apps/server` — Socket.IO + internal emit
- `packages/database` — Prisma schema, client, domain services
- `packages/ui`, `packages/eslint-config`, `packages/typescript-config` — shared tooling
