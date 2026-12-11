import type { PrismaClient, WaitlistStatus } from "../generated/prisma/client.js";
import { requireManager } from "./authz";
import type { SocketEmitPayload } from "./reservation.service";
import { DomainError, assertFound } from "./errors";

export async function joinWaitlist(
  prisma: PrismaClient,
  input: {
    restaurantId: string;
    customerId: string;
    guestCount: number;
    preferredDate: Date;
    preferredStartTime: Date;
  },
): Promise<{ entry: Awaited<ReturnType<typeof prisma.waitlist.create>>; emits: SocketEmitPayload[] }> {
  if (input.guestCount < 1) {
    throw new DomainError(400, "guestCount must be >= 1");
  }

  const restaurant = assertFound(
    await prisma.restaurant.findUnique({ where: { id: input.restaurantId } }),
    "Restaurant not found",
  );
  if (!restaurant.isActive) {
    throw new DomainError(400, "Restaurant is inactive");
  }

  const entry = await prisma.waitlist.create({
    data: {
      restaurantId: input.restaurantId,
      customerId: input.customerId,
      guestCount: input.guestCount,
      preferredDate: input.preferredDate,
      preferredStartTime: input.preferredStartTime,
      status: "WAITING",
    },
  });

  const emits: SocketEmitPayload[] = [
    {
      event: "waitlist:updated",
      rooms: [
        `restaurant:${input.restaurantId}`,
        `restaurant:${input.restaurantId}:managers`,
      ],
      data: {
        restaurantId: input.restaurantId,
        waitlistId: entry.id,
        status: entry.status,
      },
    },
  ];

  return { entry, emits };
}

export async function listWaitlist(
  prisma: PrismaClient,
  restaurantId: string,
  actorId: string,
) {
  await requireManager(prisma, restaurantId, actorId);
  return prisma.waitlist.findMany({
    where: { restaurantId },
    include: {
      customer: { select: { id: true, name: true, email: true, phone: true } },
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function updateWaitlistStatus(
  prisma: PrismaClient,
  waitlistId: string,
  actorId: string,
  status: WaitlistStatus,
): Promise<{ entry: Awaited<ReturnType<typeof prisma.waitlist.update>>; emits: SocketEmitPayload[] }> {
  const existing = assertFound(
    await prisma.waitlist.findUnique({ where: { id: waitlistId } }),
    "Waitlist entry not found",
  );

  await requireManager(prisma, existing.restaurantId, actorId);

  const entry = await prisma.waitlist.update({
    where: { id: waitlistId },
    data: { status },
  });

  const emits: SocketEmitPayload[] = [
    {
      event: "waitlist:updated",
      rooms: [
        `restaurant:${existing.restaurantId}`,
        `restaurant:${existing.restaurantId}:managers`,
      ],
      data: {
        restaurantId: existing.restaurantId,
        waitlistId: entry.id,
        status: entry.status,
      },
    },
  ];

  return { entry, emits };
}
