import type {
  PrismaClient,
  RestaurantUserRole,
  RestaurantUserStatus,
} from "../generated/prisma/client.js";
import { requireManager, requireRestaurantRole } from "./authz";
import { DomainError, assertFound } from "./errors";

export async function listStaff(prisma: PrismaClient, restaurantId: string, userId: string) {
  await requireManager(prisma, restaurantId, userId);
  return prisma.restaurantUser.findMany({
    where: { restaurantId },
    include: {
      user: {
        select: { id: true, name: true, email: true, phone: true },
      },
    },
    orderBy: { joinedAt: "asc" },
  });
}

export async function inviteStaff(
  prisma: PrismaClient,
  restaurantId: string,
  actorId: string,
  input: { email: string; role: RestaurantUserRole },
) {
  await requireManager(prisma, restaurantId, actorId);

  if (input.role === "OWNER") {
    throw new DomainError(400, "Cannot invite another OWNER via invite");
  }

  const user = assertFound(
    await prisma.user.findUnique({ where: { email: input.email } }),
    "User not found — they must register first",
  );

  try {
    return await prisma.restaurantUser.create({
      data: {
        restaurantId,
        userId: user.id,
        role: input.role,
        status: "ACTIVE",
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });
  } catch {
    throw new DomainError(409, "User is already a member of this restaurant");
  }
}

export async function updateStaffRole(
  prisma: PrismaClient,
  restaurantId: string,
  targetUserId: string,
  actorId: string,
  role: RestaurantUserRole,
) {
  await requireRestaurantRole(prisma, restaurantId, actorId, "OWNER");

  if (role === "OWNER") {
    throw new DomainError(400, "Transfer ownership is not supported in this version");
  }

  const membership = assertFound(
    await prisma.restaurantUser.findUnique({
      where: {
        restaurantId_userId: { restaurantId, userId: targetUserId },
      },
    }),
    "Membership not found",
  );

  if (membership.role === "OWNER") {
    throw new DomainError(400, "Cannot change OWNER role");
  }

  return prisma.restaurantUser.update({
    where: { id: membership.id },
    data: { role },
  });
}

export async function removeStaff(
  prisma: PrismaClient,
  restaurantId: string,
  targetUserId: string,
  actorId: string,
) {
  await requireManager(prisma, restaurantId, actorId);

  const membership = assertFound(
    await prisma.restaurantUser.findUnique({
      where: {
        restaurantId_userId: { restaurantId, userId: targetUserId },
      },
    }),
    "Membership not found",
  );

  if (membership.role === "OWNER") {
    throw new DomainError(400, "Cannot remove OWNER");
  }

  await prisma.restaurantUser.delete({ where: { id: membership.id } });
  return { id: membership.id };
}

export async function setStaffStatus(
  prisma: PrismaClient,
  restaurantId: string,
  targetUserId: string,
  actorId: string,
  status: RestaurantUserStatus,
) {
  await requireManager(prisma, restaurantId, actorId);
  const membership = assertFound(
    await prisma.restaurantUser.findUnique({
      where: {
        restaurantId_userId: { restaurantId, userId: targetUserId },
      },
    }),
    "Membership not found",
  );
  return prisma.restaurantUser.update({
    where: { id: membership.id },
    data: { status },
  });
}

export async function listMembershipsForUser(prisma: PrismaClient, userId: string) {
  return prisma.restaurantUser.findMany({
    where: { userId, status: "ACTIVE" },
    include: { restaurant: true },
  });
}
