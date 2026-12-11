import type { PrismaClient, TableSection } from "../generated/prisma/client.js";
import { DomainError, assertFound } from "./errors";
import {
  allocateTables,
  type AllocatableTable,
  type TableCombination,
} from "./allocation.service";

export type AvailabilityQuery = {
  restaurantId: string;
  startAt: Date;
  endAt: Date;
  guestCount: number;
  preferredSection?: TableSection;
};

function overlaps(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date) {
  return aStart < bEnd && bStart < aEnd;
}

function parseHm(hm: string) {
  const [h, m] = hm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

export async function checkOperatingHours(
  prisma: PrismaClient,
  restaurantId: string,
  startAt: Date,
  endAt: Date,
) {
  const restaurant = assertFound(
    await prisma.restaurant.findUnique({ where: { id: restaurantId } }),
    "Restaurant not found",
  );

  if (!restaurant.isActive) {
    throw new DomainError(400, "Restaurant is inactive");
  }

  if (endAt <= startAt) {
    throw new DomainError(400, "endAt must be after startAt");
  }

  const day = startAt.getDay();
  const hours = await prisma.restaurantOperatingHours.findUnique({
    where: {
      restaurantId_dayOfWeek: { restaurantId, dayOfWeek: day },
    },
  });

  const opening = hours?.isClosed
    ? null
    : (hours?.openingTime ?? restaurant.openingTime);
  const closing = hours?.isClosed
    ? null
    : (hours?.closingTime ?? restaurant.closingTime);

  if (!opening || !closing) {
    throw new DomainError(400, "Restaurant is closed on this day");
  }

  const startMin = startAt.getHours() * 60 + startAt.getMinutes();
  const endMin = endAt.getHours() * 60 + endAt.getMinutes();
  const openMin = parseHm(opening);
  const closeMin = parseHm(closing);

  if (startMin < openMin || endMin > closeMin) {
    throw new DomainError(400, "Requested time is outside operating hours");
  }

  return restaurant;
}

export async function getAvailableTables(
  prisma: PrismaClient,
  query: AvailabilityQuery,
): Promise<{
  availableTables: AllocatableTable[];
  suggestedCombination: TableCombination | null;
  combinations: TableCombination[];
}> {
  const { restaurantId, startAt, endAt, guestCount, preferredSection } = query;

  await checkOperatingHours(prisma, restaurantId, startAt, endAt);

  const tables = await prisma.restaurantTable.findMany({
    where: {
      restaurantId,
      status: "ACTIVE",
    },
    orderBy: { seatingCapacity: "asc" },
  });

  const [slots, sessions] = await Promise.all([
    prisma.tableBookingSlot.findMany({
      where: {
        status: "ACTIVE",
        table: { restaurantId },
        startAt: { lt: endAt },
        endAt: { gt: startAt },
      },
      select: { tableId: true, startAt: true, endAt: true },
    }),
    prisma.tableSession.findMany({
      where: {
        status: "ACTIVE",
        table: { restaurantId },
      },
      select: {
        tableId: true,
        seatedAt: true,
        expectedReleaseAt: true,
      },
    }),
  ]);

  const blocked = new Set<string>();

  for (const slot of slots) {
    if (overlaps(startAt, endAt, slot.startAt, slot.endAt)) {
      blocked.add(slot.tableId);
    }
  }

  for (const session of sessions) {
    const release = session.expectedReleaseAt ?? new Date(endAt.getTime() + 1);
    if (overlaps(startAt, endAt, session.seatedAt, release)) {
      blocked.add(session.tableId);
    }
  }

  const availableTables: AllocatableTable[] = tables
    .filter((t) => !blocked.has(t.id))
    .map((t) => ({
      id: t.id,
      tableNumber: t.tableNumber,
      seatingCapacity: t.seatingCapacity,
      section: t.section,
    }));

  const suggestedCombination = allocateTables(
    availableTables,
    guestCount,
    preferredSection,
  );

  const singles = availableTables
    .filter((t) => t.seatingCapacity >= guestCount)
    .map((t) => ({
      tables: [t],
      totalCapacity: t.seatingCapacity,
      waste: t.seatingCapacity - guestCount,
    }));

  return {
    availableTables,
    suggestedCombination,
    combinations: suggestedCombination
      ? [suggestedCombination, ...singles.filter((s) => s.tables[0]?.id !== suggestedCombination.tables[0]?.id)]
      : singles,
  };
}
