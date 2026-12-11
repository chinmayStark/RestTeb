# Vibethon Memory

## Project
- Turborepo: `apps/web` (Next.js APIs + UI), `apps/server` (Socket.IO + internal emit), `packages/database` (Prisma 7 + domain services)
- Domain REST in Next.js `/api/*`; sockets on Express `:4000`

## Database
- Models: User (passwordHash), Restaurant*, tables, reservations, booking slots, sessions, waitlist, operating hours
- Floor plan: `RestaurantFloor`, `FloorPlanElement`; `RestaurantTable` has `floorId`, `shape`, `positionX/Y`, `width/height`, `rotation`, `version` on floor
- Services: `floor.service` (`list/create/get/update/deleteFloor`, `saveFloorLayout` optimistic version, `getFloorAvailability`)
- Services exported from `@repo/database` / `@repo/database/services`
- Scripts: `generate`, `db:push`, `db:constraints`, `db:seed`, `test`
- Exclusion: `TableBookingSlot_no_overlap_active` via `tsrange` + GiST; one ACTIVE session per table
- Seed users (password `password123`):
  - owner@vibethon.test / manager@vibethon.test / waiter@vibethon.test
  - customer1@vibethon.test / customer2@vibethon.test
  - Demo Bistro id `00000000-0000-4000-8000-000000000001` + Main Floor layout

## Auth
- NextAuth credentials + JWT; field `passwordHash`
- Socket token: `GET /api/socket-token` (JWT with AUTH_SECRET)

## Realtime
- Express Socket.IO auth via socket token
- Rooms: `restaurant:{id}`, `:staff`, `:managers`
- Next.js posts emits to `POST /api/v1/internal/emit` with `INTERNAL_EMIT_SECRET`
- Floor save emits `floor:layout_updated` + `table:availability_changed`

## Floor plan UI
- Route: `/dashboard/restaurants/[restaurantId]/floor-plan`
- Components: `components/floor-plan/*` (R3F canvas, zustand store, toolbar, properties)
- Libs: `three`, `@react-three/fiber`, `@react-three/drei`, `zustand`
- APIs: `/api/restaurants/:id/floors`, `.../floors/:floorId`, `.../layout`, `.../availability`
- Manager dashboard links to designer via “Open designer”

## UI routes
- Marketing landing `/` (RestTab homepage under `app/(marketing)`)
- App routes under `app/(app)`: `/restaurants`, `/reservations`, `/manager`, `/waiter`, `/dashboard`, `/login`, `/register`
- Landing components: `components/landing/*`, mock data: `data/restaurants.ts`
- Brand: RestTab (forest/emerald/cream/gold); logo in `components/brand/logo.tsx`

## Env
- Shared: `DATABASE_URL`, `AUTH_SECRET`, `INTERNAL_EMIT_SECRET`
- Web: `EXPRESS_URL`, `NEXT_PUBLIC_SOCKET_URL`
- Server: `CLIENT_ORIGIN`, `AUTH_SECRET`, `INTERNAL_EMIT_SECRET`

## Notes
- `@repo/database` imports are extensionless (Bundler resolution) so Next can resolve Prisma `client.ts`
- After clone: `pnpm --filter @repo/database generate` (generated client is gitignored)
- Docs: root `README.md` (overview) + `SETUP.md` (env, db, seed, troubleshooting)
- Prisma global singleton uses `PRISMA_CLIENT_EPOCH` — bump after schema model changes so Next HMR does not keep a stale client (`restaurantFloor` undefined → 500)
- `handleRouteError` duck-types `DomainError` (Turbopack can duplicate the class) and surfaces Error.message in non-production
