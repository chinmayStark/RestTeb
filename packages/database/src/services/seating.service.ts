import type { PrismaClient } from "../generated/prisma/client.js";
import { requireStaff } from "./authz";
import type { SocketEmitPayload } from "./reservation.service";
import { DomainError, assertFound } from "./errors";

export async function seatTable(
  prisma: PrismaClient,
  input: {
    tableId: string;
    actorId: string;
    reservationId?: string;
    expectedReleaseAt?: Date;
  },
): Promise<{ session: Awaited<ReturnType<typeof prisma.tableSession.create>>; emits: SocketEmitPayload[] }> {
  const table = assertFound(
    await prisma.restaurantTable.findUnique({ where: { id: input.tableId } }),
    "Table not found",
  );

  await requireStaff(prisma, table.restaurantId, input.actorId);

  if (table.status !== "ACTIVE") {
    throw new DomainError(400, "Table is not available for seating");
  }

  const existing = await prisma.tableSession.findFirst({
    where: { tableId: input.tableId, status: "ACTIVE" },
  });
  if (existing) {
    throw new DomainError(409, "Table already has an active seating session");
  }

  if (input.reservationId) {
    const reservation = assertFound(
      await prisma.reservation.findUnique({ where: { id: input.reservationId } }),
      "Reservation not found",
    );
    if (reservation.restaurantId !== table.restaurantId) {
      throw new DomainError(400, "Reservation does not belong to this restaurant");
    }
  }

  try {
    const session = await prisma.tableSession.create({
      data: {
        tableId: input.tableId,
        reservationId: input.reservationId,
        seatedById: input.actorId,
        expectedReleaseAt: input.expectedReleaseAt,
        status: "ACTIVE",
      },
    });

    const emits: SocketEmitPayload[] = [
      {
        event: "table:occupied",
        rooms: [
          `restaurant:${table.restaurantId}`,
          `restaurant:${table.restaurantId}:staff`,
        ],
        data: {
          restaurantId: table.restaurantId,
          tableIds: [table.id],
          sessionId: session.id,
          reservationId: input.reservationId ?? null,
        },
      },
      {
        event: "table:availability_changed",
        rooms: [`restaurant:${table.restaurantId}`],
        data: {
          restaurantId: table.restaurantId,
          tableIds: [table.id],
        },
      },
    ];

    return { session, emits };
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (message.includes("TableSession_one_active_per_table")) {
      throw new DomainError(409, "Table already occupied");
    }
    throw err;
  }
}

export async function releaseTable(
  prisma: PrismaClient,
  tableId: string,
  actorId: string,
): Promise<{ session: Awaited<ReturnType<typeof prisma.tableSession.update>>; emits: SocketEmitPayload[] }> {
  const table = assertFound(
    await prisma.restaurantTable.findUnique({ where: { id: tableId } }),
    "Table not found",
  );
  await requireStaff(prisma, table.restaurantId, actorId);

  const active = assertFound(
    await prisma.tableSession.findFirst({
      where: { tableId, status: "ACTIVE" },
    }),
    "No active seating session for this table",
  );

  const session = await prisma.$transaction(async (tx) => {
    const updated = await tx.tableSession.update({
      where: { id: active.id },
      data: {
        status: "COMPLETED",
        releasedAt: new Date(),
      },
    });

    if (active.reservationId) {
      await tx.reservation.update({
        where: { id: active.reservationId },
        data: { status: "COMPLETED" },
      });
      await tx.tableBookingSlot.updateMany({
        where: { reservationId: active.reservationId, status: "ACTIVE" },
        data: { status: "RELEASED" },
      });
    }

    return updated;
  });

  const emits: SocketEmitPayload[] = [
    {
      event: "table:released",
      rooms: [
        `restaurant:${table.restaurantId}`,
        `restaurant:${table.restaurantId}:staff`,
      ],
      data: {
        restaurantId: table.restaurantId,
        tableIds: [table.id],
        sessionId: session.id,
      },
    },
    {
      event: "table:availability_changed",
      rooms: [`restaurant:${table.restaurantId}`],
      data: {
        restaurantId: table.restaurantId,
        tableIds: [table.id],
      },
    },
  ];

  return { session, emits };
}

export async function listSeating(
  prisma: PrismaClient,
  restaurantId: string,
  actorId: string,
) {
  await requireStaff(prisma, restaurantId, actorId);
  return prisma.tableSession.findMany({
    where: {
      status: "ACTIVE",
      table: { restaurantId },
    },
    include: {
      table: true,
      reservation: {
        include: {
          customer: { select: { id: true, name: true, email: true } },
        },
      },
    },
    orderBy: { seatedAt: "asc" },
  });
}
