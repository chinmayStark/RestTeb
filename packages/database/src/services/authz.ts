import type { PrismaClient, RestaurantUserRole } from "../generated/prisma/client.js";
import { DomainError } from "./errors";

const ROLE_RANK: Record<RestaurantUserRole, number> = {
  WAITER: 1,
  MANAGER: 2,
  OWNER: 3,
};

export async function getMembership(
  prisma: PrismaClient,
  restaurantId: string,
  userId: string,
) {
  return prisma.restaurantUser.findUnique({
    where: {
      restaurantId_userId: { restaurantId, userId },
    },
  });
}

export async function requireRestaurantRole(
  prisma: PrismaClient,
  restaurantId: string,
  userId: string,
  minRole: RestaurantUserRole,
) {
  const membership = await getMembership(prisma, restaurantId, userId);

  if (!membership || membership.status !== "ACTIVE") {
    throw new DomainError(403, "Not a member of this restaurant");
  }

  if (ROLE_RANK[membership.role] < ROLE_RANK[minRole]) {
    throw new DomainError(403, "Insufficient restaurant role");
  }

  return membership;
}

export async function requireStaff(
  prisma: PrismaClient,
  restaurantId: string,
  userId: string,
) {
  return requireRestaurantRole(prisma, restaurantId, userId, "WAITER");
}

export async function requireManager(
  prisma: PrismaClient,
  restaurantId: string,
  userId: string,
) {
  return requireRestaurantRole(prisma, restaurantId, userId, "MANAGER");
}
