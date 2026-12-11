import type {
  PrismaClient,
  ReservationStatus,
  TableSection,
} from "../generated/prisma/client.js";
import { getMembership, requireManager, requireStaff } from "./authz";
import { getAvailableTables } from "./availability.service";
import { DomainError, assertFound } from "./errors";

export type SocketEmitPayload = {
  event: string;
  rooms: string[];
  data: Record<string, unknown>;
};

function reservationNumber() {
  return `RSV-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export async function createReservation(
  prisma: PrismaClient,
  input: {
    restaurantId: string;
    customerId: string;
    startAt: Date;
    endAt: Date;
    guestCount: number;
    specialRequests?: string;
    preferredSection?: TableSection;
    createdById: string;
    asManager?: boolean;
  },
): Promise<{ reservation: Awaited<ReturnType<typeof prisma.reservation.create>>; emits: SocketEmitPayload[] }> {
  if (input.asManager) {
    await requireManager(prisma, input.restaurantId, input.createdById);
  } else if (input.customerId !== input.createdById) {
    throw new DomainError(403, "Cannot create reservation for another customer");
  }

  if (!(input.startAt instanceof Date) || Number.isNaN(input.startAt.getTime())) {
    throw new DomainError(400, "Invalid start time");
  }
  if (!(input.endAt instanceof Date) || Number.isNaN(input.endAt.getTime())) {
    throw new DomainError(400, "Invalid end time");
  }
  if (input.endAt <= input.startAt) {
    throw new DomainError(400, "End time must be after start time");
  }
  if (input.guestCount < 1) {
    throw new DomainError(400, "Guest count must be at least 1");
  }
  if (!input.asManager && input.startAt.getTime() < Date.now() - 60_000) {
    throw new DomainError(400, "Cannot book a time in the past");
  }

  const availability = await getAvailableTables(prisma, {
    restaurantId: input.restaurantId,
    startAt: input.startAt,
    endAt: input.endAt,
    guestCount: input.guestCount,
    preferredSection: input.preferredSection,
  });

  const combo = availability.suggestedCombination;
  if (!combo) {
    throw new DomainError(409, "No tables available for the requested party size/time");
  }

  const reservationDate = new Date(input.startAt);
  reservationDate.setHours(0, 0, 0, 0);

  try {
    const reservation = await prisma.$transaction(async (tx) => {
      // Re-check locks inside transaction by creating slots (exclusion constraint enforces)
      const created = await tx.reservation.create({
        data: {
          restaurantId: input.restaurantId,
          customerId: input.customerId,
          reservationNumber: reservationNumber(),
          reservationDate,
          startAt: input.startAt,
          endAt: input.endAt,
          guestCount: input.guestCount,
          status: "CONFIRMED",
          specialRequests: input.specialRequests,
          bookingSlots: {
            create: combo.tables.map((t) => ({
              tableId: t.id,
              startAt: input.startAt,
              endAt: input.endAt,
              status: "ACTIVE",
            })),
          },
          statusHistory: {
            create: {
              oldStatus: null,
              newStatus: "CONFIRMED",
              changedById: input.createdById,
              remarks: "Reservation created",
            },
          },
        },
        include: { bookingSlots: true },
      });
      return created;
    });

    const tableIds = combo.tables.map((t) => t.id);
    const emits: SocketEmitPayload[] = [
      {
        event: "reservation:created",
        rooms: [
          `restaurant:${input.restaurantId}`,
          `restaurant:${input.restaurantId}:staff`,
          `restaurant:${input.restaurantId}:managers`,
        ],
        data: {
          restaurantId: input.restaurantId,
          reservationId: reservation.id,
          tableIds,
          startAt: input.startAt.toISOString(),
          endAt: input.endAt.toISOString(),
          date: reservationDate.toISOString().slice(0, 10),
          guestCount: input.guestCount,
        },
      },
      {
        event: "table:assigned",
        rooms: [
          `restaurant:${input.restaurantId}`,
          `restaurant:${input.restaurantId}:staff`,
        ],
        data: {
          restaurantId: input.restaurantId,
          reservationId: reservation.id,
          tableIds,
          startAt: input.startAt.toISOString(),
          endAt: input.endAt.toISOString(),
        },
      },
      {
        event: "table:availability_changed",
        rooms: [`restaurant:${input.restaurantId}`],
        data: {
          restaurantId: input.restaurantId,
          tableIds,
          startAt: input.startAt.toISOString(),
          endAt: input.endAt.toISOString(),
          date: reservationDate.toISOString().slice(0, 10),
        },
      },
    ];

    return { reservation, emits };
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (message.includes("TableBookingSlot_no_overlap_active") || message.includes("overlap")) {
      throw new DomainError(409, "Table was just booked by someone else — try again");
    }
    throw err;
  }
}

export async function listReservations(
  prisma: PrismaClient,
  actorId: string,
  filters: {
    restaurantId?: string;
    customerId?: string;
    date?: Date;
  },
) {
  if (filters.restaurantId) {
    await requireStaff(prisma, filters.restaurantId, actorId);
  } else if (filters.customerId && filters.customerId !== actorId) {
    throw new DomainError(403, "Cannot view other customers' reservations");
  } else if (!filters.customerId) {
    filters.customerId = actorId;
  }

  return prisma.reservation.findMany({
    where: {
      restaurantId: filters.restaurantId,
      customerId: filters.customerId,
      reservationDate: filters.date,
    },
    include: {
      bookingSlots: { include: { table: true } },
      restaurant: { select: { id: true, name: true } },
      customer: { select: { id: true, name: true, email: true } },
    },
    orderBy: { startAt: "asc" },
  });
}

export async function getReservation(
  prisma: PrismaClient,
  reservationId: string,
  actorId: string,
) {
  const reservation = assertFound(
    await prisma.reservation.findUnique({
      where: { id: reservationId },
      include: {
        bookingSlots: { include: { table: true } },
        statusHistory: { orderBy: { createdAt: "asc" } },
        restaurant: true,
        customer: { select: { id: true, name: true, email: true } },
      },
    }),
    "Reservation not found",
  );

  if (reservation.customerId !== actorId) {
    await requireStaff(prisma, reservation.restaurantId, actorId);
  }

  return reservation;
}

export async function updateReservationStatus(
  prisma: PrismaClient,
  reservationId: string,
  actorId: string,
  newStatus: ReservationStatus,
  remarks?: string,
): Promise<{ reservation: Awaited<ReturnType<typeof prisma.reservation.update>>; emits: SocketEmitPayload[] }> {
  const existing = assertFound(
    await prisma.reservation.findUnique({
      where: { id: reservationId },
      include: { bookingSlots: true },
    }),
    "Reservation not found",
  );

  await requireManager(prisma, existing.restaurantId, actorId);

  const reservation = await prisma.$transaction(async (tx) => {
    const updated = await tx.reservation.update({
      where: { id: reservationId },
      data: { status: newStatus },
      include: { bookingSlots: true },
    });

    await tx.reservationStatusHistory.create({
      data: {
        reservationId,
        oldStatus: existing.status,
        newStatus,
        changedById: actorId,
        remarks,
      },
    });

    if (newStatus === "CANCELLED" || newStatus === "NO_SHOW") {
      await tx.tableBookingSlot.updateMany({
        where: { reservationId, status: "ACTIVE" },
        data: { status: newStatus === "CANCELLED" ? "CANCELLED" : "RELEASED" },
      });
    }

    return updated;
  });

  const tableIds = reservation.bookingSlots.map((s) => s.tableId);
  const event =
    newStatus === "CANCELLED"
      ? "reservation:cancelled"
      : newStatus === "CONFIRMED"
        ? "reservation:confirmed"
        : "reservation:updated";

  const emits: SocketEmitPayload[] = [
    {
      event,
      rooms: [
        `restaurant:${existing.restaurantId}`,
        `restaurant:${existing.restaurantId}:staff`,
        `restaurant:${existing.restaurantId}:managers`,
      ],
      data: {
        restaurantId: existing.restaurantId,
        reservationId,
        status: newStatus,
        tableIds,
        startAt: existing.startAt.toISOString(),
        endAt: existing.endAt.toISOString(),
      },
    },
    {
      event: "table:availability_changed",
      rooms: [`restaurant:${existing.restaurantId}`],
      data: {
        restaurantId: existing.restaurantId,
        tableIds,
        startAt: existing.startAt.toISOString(),
        endAt: existing.endAt.toISOString(),
      },
    },
  ];

  return { reservation, emits };
}

export async function cancelReservation(
  prisma: PrismaClient,
  reservationId: string,
  actorId: string,
) {
  const existing = assertFound(
    await prisma.reservation.findUnique({ where: { id: reservationId } }),
    "Reservation not found",
  );

  const membership = await getMembership(prisma, existing.restaurantId, actorId);
  const isStaff =
    membership?.status === "ACTIVE" &&
    (membership.role === "OWNER" ||
      membership.role === "MANAGER" ||
      membership.role === "WAITER");

  if (existing.customerId !== actorId && !isStaff) {
    throw new DomainError(403, "Not allowed to cancel this reservation");
  }

  if (existing.status === "CANCELLED") {
    throw new DomainError(400, "Reservation already cancelled");
  }

  // Customers cancel via this path; managers can also use status endpoint
  const reservation = await prisma.$transaction(async (tx) => {
    const updated = await tx.reservation.update({
      where: { id: reservationId },
      data: { status: "CANCELLED" },
      include: { bookingSlots: true },
    });
    await tx.tableBookingSlot.updateMany({
      where: { reservationId, status: "ACTIVE" },
      data: { status: "CANCELLED" },
    });
    await tx.reservationStatusHistory.create({
      data: {
        reservationId,
        oldStatus: existing.status,
        newStatus: "CANCELLED",
        changedById: actorId,
        remarks: "Cancelled",
      },
    });
    return updated;
  });

  const tableIds = reservation.bookingSlots.map((s) => s.tableId);
  const emits: SocketEmitPayload[] = [
    {
      event: "reservation:cancelled",
      rooms: [
        `restaurant:${existing.restaurantId}`,
        `restaurant:${existing.restaurantId}:staff`,
      ],
      data: {
        restaurantId: existing.restaurantId,
        reservationId,
        tableIds,
        startAt: existing.startAt.toISOString(),
        endAt: existing.endAt.toISOString(),
      },
    },
    {
      event: "table:availability_changed",
      rooms: [`restaurant:${existing.restaurantId}`],
      data: {
        restaurantId: existing.restaurantId,
        tableIds,
        startAt: existing.startAt.toISOString(),
        endAt: existing.endAt.toISOString(),
      },
    },
  ];

  // Soft-notify waitlist entries for same date
  const waitlisted = await prisma.waitlist.findMany({
    where: {
      restaurantId: existing.restaurantId,
      status: "WAITING",
      preferredDate: existing.reservationDate,
    },
  });

  if (waitlisted.length > 0) {
    await prisma.waitlist.updateMany({
      where: { id: { in: waitlisted.map((w) => w.id) } },
      data: { status: "NOTIFIED" },
    });
    emits.push({
      event: "waitlist:updated",
      rooms: [
        `restaurant:${existing.restaurantId}`,
        `restaurant:${existing.restaurantId}:managers`,
      ],
      data: {
        restaurantId: existing.restaurantId,
        count: waitlisted.length,
      },
    });
  }

  return { reservation, emits };
}
