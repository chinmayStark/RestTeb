-- CreateExtension
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- CreateEnum
CREATE TYPE "RestaurantUserRole" AS ENUM ('OWNER', 'MANAGER', 'WAITER');
CREATE TYPE "RestaurantUserStatus" AS ENUM ('INVITED', 'ACTIVE', 'DISABLED');
CREATE TYPE "TableSection" AS ENUM ('INDOOR', 'OUTDOOR', 'ROOFTOP', 'BAR', 'PRIVATE');
CREATE TYPE "TableType" AS ENUM ('REGULAR', 'VIP', 'BOOTH');
CREATE TYPE "TableStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'MAINTENANCE');
CREATE TYPE "ReservationStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'NO_SHOW');
CREATE TYPE "BookingSlotStatus" AS ENUM ('ACTIVE', 'RELEASED', 'CANCELLED');
CREATE TYPE "TableSessionStatus" AS ENUM ('ACTIVE', 'COMPLETED');
CREATE TYPE "WaitlistStatus" AS ENUM ('WAITING', 'NOTIFIED', 'BOOKED', 'EXPIRED', 'CANCELLED');

-- AlterTable User (password -> passwordHash, add phone, keep data if present)
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "phone" TEXT;
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'User' AND column_name = 'password'
  ) THEN
    ALTER TABLE "User" RENAME COLUMN "password" TO "passwordHash";
  ELSIF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'User' AND column_name = 'passwordHash'
  ) THEN
    ALTER TABLE "User" ADD COLUMN "passwordHash" TEXT;
  END IF;
END $$;

-- CreateTable Restaurant
CREATE TABLE IF NOT EXISTS "Restaurant" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "address" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "openingTime" TEXT NOT NULL,
    "closingTime" TEXT NOT NULL,
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Restaurant_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "RestaurantUser" (
    "id" TEXT NOT NULL,
    "restaurantId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" "RestaurantUserRole" NOT NULL,
    "status" "RestaurantUserStatus" NOT NULL DEFAULT 'ACTIVE',
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RestaurantUser_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "RestaurantTable" (
    "id" TEXT NOT NULL,
    "restaurantId" TEXT NOT NULL,
    "tableNumber" TEXT NOT NULL,
    "seatingCapacity" INTEGER NOT NULL,
    "section" "TableSection" NOT NULL DEFAULT 'INDOOR',
    "tableType" "TableType" NOT NULL DEFAULT 'REGULAR',
    "status" "TableStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "RestaurantTable_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Reservation" (
    "id" TEXT NOT NULL,
    "restaurantId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "reservationNumber" TEXT NOT NULL,
    "reservationDate" DATE NOT NULL,
    "startAt" TIMESTAMP(3) NOT NULL,
    "endAt" TIMESTAMP(3) NOT NULL,
    "guestCount" INTEGER NOT NULL,
    "status" "ReservationStatus" NOT NULL DEFAULT 'PENDING',
    "specialRequests" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Reservation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "TableBookingSlot" (
    "id" TEXT NOT NULL,
    "reservationId" TEXT NOT NULL,
    "tableId" TEXT NOT NULL,
    "startAt" TIMESTAMP(3) NOT NULL,
    "endAt" TIMESTAMP(3) NOT NULL,
    "status" "BookingSlotStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "TableBookingSlot_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "TableSession" (
    "id" TEXT NOT NULL,
    "reservationId" TEXT,
    "tableId" TEXT NOT NULL,
    "seatedById" TEXT NOT NULL,
    "seatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expectedReleaseAt" TIMESTAMP(3),
    "releasedAt" TIMESTAMP(3),
    "status" "TableSessionStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "TableSession_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "ReservationStatusHistory" (
    "id" TEXT NOT NULL,
    "reservationId" TEXT NOT NULL,
    "oldStatus" "ReservationStatus",
    "newStatus" "ReservationStatus" NOT NULL,
    "changedById" TEXT NOT NULL,
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ReservationStatusHistory_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Waitlist" (
    "id" TEXT NOT NULL,
    "restaurantId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "guestCount" INTEGER NOT NULL,
    "preferredDate" DATE NOT NULL,
    "preferredStartTime" TIMESTAMP(3) NOT NULL,
    "status" "WaitlistStatus" NOT NULL DEFAULT 'WAITING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Waitlist_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "RestaurantOperatingHours" (
    "id" TEXT NOT NULL,
    "restaurantId" TEXT NOT NULL,
    "dayOfWeek" INTEGER NOT NULL,
    "openingTime" TEXT NOT NULL,
    "closingTime" TEXT NOT NULL,
    "isClosed" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "RestaurantOperatingHours_pkey" PRIMARY KEY ("id")
);

-- Uniques / indexes
CREATE UNIQUE INDEX IF NOT EXISTS "Reservation_reservationNumber_key" ON "Reservation"("reservationNumber");
CREATE UNIQUE INDEX IF NOT EXISTS "RestaurantUser_restaurantId_userId_key" ON "RestaurantUser"("restaurantId", "userId");
CREATE UNIQUE INDEX IF NOT EXISTS "RestaurantTable_restaurantId_tableNumber_key" ON "RestaurantTable"("restaurantId", "tableNumber");
CREATE UNIQUE INDEX IF NOT EXISTS "RestaurantOperatingHours_restaurantId_dayOfWeek_key" ON "RestaurantOperatingHours"("restaurantId", "dayOfWeek");

CREATE INDEX IF NOT EXISTS "RestaurantUser_userId_idx" ON "RestaurantUser"("userId");
CREATE INDEX IF NOT EXISTS "RestaurantUser_restaurantId_idx" ON "RestaurantUser"("restaurantId");
CREATE INDEX IF NOT EXISTS "RestaurantTable_restaurantId_idx" ON "RestaurantTable"("restaurantId");
CREATE INDEX IF NOT EXISTS "Reservation_restaurantId_reservationDate_idx" ON "Reservation"("restaurantId", "reservationDate");
CREATE INDEX IF NOT EXISTS "Reservation_customerId_idx" ON "Reservation"("customerId");
CREATE INDEX IF NOT EXISTS "Reservation_status_idx" ON "Reservation"("status");
CREATE INDEX IF NOT EXISTS "TableBookingSlot_tableId_startAt_endAt_idx" ON "TableBookingSlot"("tableId", "startAt", "endAt");
CREATE INDEX IF NOT EXISTS "TableBookingSlot_reservationId_idx" ON "TableBookingSlot"("reservationId");
CREATE INDEX IF NOT EXISTS "TableBookingSlot_status_idx" ON "TableBookingSlot"("status");
CREATE INDEX IF NOT EXISTS "TableSession_tableId_status_idx" ON "TableSession"("tableId", "status");
CREATE INDEX IF NOT EXISTS "TableSession_reservationId_idx" ON "TableSession"("reservationId");
CREATE INDEX IF NOT EXISTS "ReservationStatusHistory_reservationId_idx" ON "ReservationStatusHistory"("reservationId");
CREATE INDEX IF NOT EXISTS "Waitlist_restaurantId_status_idx" ON "Waitlist"("restaurantId", "status");
CREATE INDEX IF NOT EXISTS "Waitlist_customerId_idx" ON "Waitlist"("customerId");
CREATE INDEX IF NOT EXISTS "RestaurantOperatingHours_restaurantId_idx" ON "RestaurantOperatingHours"("restaurantId");

-- FKs
ALTER TABLE "RestaurantUser" DROP CONSTRAINT IF EXISTS "RestaurantUser_restaurantId_fkey";
ALTER TABLE "RestaurantUser" ADD CONSTRAINT "RestaurantUser_restaurantId_fkey" FOREIGN KEY ("restaurantId") REFERENCES "Restaurant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RestaurantUser" DROP CONSTRAINT IF EXISTS "RestaurantUser_userId_fkey";
ALTER TABLE "RestaurantUser" ADD CONSTRAINT "RestaurantUser_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "RestaurantTable" DROP CONSTRAINT IF EXISTS "RestaurantTable_restaurantId_fkey";
ALTER TABLE "RestaurantTable" ADD CONSTRAINT "RestaurantTable_restaurantId_fkey" FOREIGN KEY ("restaurantId") REFERENCES "Restaurant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Reservation" DROP CONSTRAINT IF EXISTS "Reservation_restaurantId_fkey";
ALTER TABLE "Reservation" ADD CONSTRAINT "Reservation_restaurantId_fkey" FOREIGN KEY ("restaurantId") REFERENCES "Restaurant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Reservation" DROP CONSTRAINT IF EXISTS "Reservation_customerId_fkey";
ALTER TABLE "Reservation" ADD CONSTRAINT "Reservation_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "TableBookingSlot" DROP CONSTRAINT IF EXISTS "TableBookingSlot_reservationId_fkey";
ALTER TABLE "TableBookingSlot" ADD CONSTRAINT "TableBookingSlot_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES "Reservation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TableBookingSlot" DROP CONSTRAINT IF EXISTS "TableBookingSlot_tableId_fkey";
ALTER TABLE "TableBookingSlot" ADD CONSTRAINT "TableBookingSlot_tableId_fkey" FOREIGN KEY ("tableId") REFERENCES "RestaurantTable"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "TableSession" DROP CONSTRAINT IF EXISTS "TableSession_reservationId_fkey";
ALTER TABLE "TableSession" ADD CONSTRAINT "TableSession_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES "Reservation"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "TableSession" DROP CONSTRAINT IF EXISTS "TableSession_tableId_fkey";
ALTER TABLE "TableSession" ADD CONSTRAINT "TableSession_tableId_fkey" FOREIGN KEY ("tableId") REFERENCES "RestaurantTable"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TableSession" DROP CONSTRAINT IF EXISTS "TableSession_seatedById_fkey";
ALTER TABLE "TableSession" ADD CONSTRAINT "TableSession_seatedById_fkey" FOREIGN KEY ("seatedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "ReservationStatusHistory" DROP CONSTRAINT IF EXISTS "ReservationStatusHistory_reservationId_fkey";
ALTER TABLE "ReservationStatusHistory" ADD CONSTRAINT "ReservationStatusHistory_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES "Reservation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ReservationStatusHistory" DROP CONSTRAINT IF EXISTS "ReservationStatusHistory_changedById_fkey";
ALTER TABLE "ReservationStatusHistory" ADD CONSTRAINT "ReservationStatusHistory_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Waitlist" DROP CONSTRAINT IF EXISTS "Waitlist_restaurantId_fkey";
ALTER TABLE "Waitlist" ADD CONSTRAINT "Waitlist_restaurantId_fkey" FOREIGN KEY ("restaurantId") REFERENCES "Restaurant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Waitlist" DROP CONSTRAINT IF EXISTS "Waitlist_customerId_fkey";
ALTER TABLE "Waitlist" ADD CONSTRAINT "Waitlist_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "RestaurantOperatingHours" DROP CONSTRAINT IF EXISTS "RestaurantOperatingHours_restaurantId_fkey";
ALTER TABLE "RestaurantOperatingHours" ADD CONSTRAINT "RestaurantOperatingHours_restaurantId_fkey" FOREIGN KEY ("restaurantId") REFERENCES "Restaurant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- One ACTIVE seating session per table
CREATE UNIQUE INDEX IF NOT EXISTS "TableSession_one_active_per_table"
ON "TableSession" ("tableId")
WHERE "status" = 'ACTIVE';

-- Prevent overlapping ACTIVE booking slots for the same table
ALTER TABLE "TableBookingSlot" DROP CONSTRAINT IF EXISTS "TableBookingSlot_no_overlap_active";
ALTER TABLE "TableBookingSlot"
  ADD CONSTRAINT "TableBookingSlot_no_overlap_active"
  EXCLUDE USING gist (
    "tableId" WITH =,
    tsrange("startAt", "endAt", '[)') WITH &&
  )
  WHERE ("status" = 'ACTIVE');
