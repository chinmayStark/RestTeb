# Vibethon Memory

## Project
- Turborepo: `apps/web` (Next.js APIs + UI), `apps/server` (Socket.IO + internal emit), `packages/database` (Prisma 7 + domain services)
- Domain REST in Next.js `/api/*`; sockets on Express `:4000`
- No hotel/multi-outlet module yet (restaurant-only MVP)

## Database
- Models: User (passwordHash), Restaurant*, tables, reservations, booking slots, sessions, waitlist, operating hours
- Floor plan: `RestaurantFloor`, `FloorPlanElement`; `RestaurantTable` has `floorId`, `shape`, `positionX/Y`, `width/height`, `rotation`, `version` on floor
- Services: floor, reservation (past-booking validation), seating, waitlist, etc.
- Scripts: `generate`, `db:push`, `db:constraints`, `db:seed`, `test`
- Seed: password `password123`; Demo Bistro `00000000-0000-4000-8000-000000000001`

## Auth / registration
- NextAuth credentials + JWT
- `/register` customer signup; `/register?type=restaurant` titled **Restaurant Registration** → redirects to `/manager`
- Manager page section **Restaurant Registration** (required restaurant name + address/phone/email)

## Realtime
- Socket rooms + internal emit; floor save emits layout + availability events

## UI
- Manager: registration, live tables, add table, invite staff, reservation confirm/cancel/complete, waitlist BOOKED/CANCELLED
- Booking: min date today, past/end validation, loading/busy states
- Waiter: seat/release with busy + empty states
- Footer auth-aware; seating API requires staff

## Notes
- Prisma `PRISMA_CLIENT_EPOCH` — bump after schema model changes (stale global → `restaurantFloor` undefined 500s)
- `handleRouteError` duck-types DomainError; surfaces Error.message in non-production
- Docs: `README.md`, `SETUP.md`, `prompt.md` (archives homepage + floor-plan + audit prompts)
