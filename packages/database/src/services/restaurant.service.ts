import type { PrismaClient } from "../generated/prisma/client.js";
import { requireManager, requireRestaurantRole } from "./authz";
import { DomainError, assertFound } from "./errors";

export type CreateRestaurantInput = {
  name: string;
  description?: string;
  address: string;
  phone: string;
  email: string;
  openingTime: string;
  closingTime: string;
  timezone?: string;
};

export async function listRestaurants(prisma: PrismaClient, activeOnly = true) {
  return prisma.restaurant.findMany({
    where: activeOnly ? { isActive: true } : undefined,
    orderBy: { name: "asc" },
  });
}

export async function getRestaurant(prisma: PrismaClient, restaurantId: string) {
  return assertFound(
    await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      include: {
        operatingHours: { orderBy: { dayOfWeek: "asc" } },
        tables: { orderBy: { tableNumber: "asc" } },
      },
    }),
    "Restaurant not found",
  );
}

export async function createRestaurant(
  prisma: PrismaClient,
  ownerId: string,
  input: CreateRestaurantInput,
) {
  return prisma.$transaction(async (tx) => {
    const restaurant = await tx.restaurant.create({
      data: {
        name: input.name,
        description: input.description,
        address: input.address,
        phone: input.phone,
        email: input.email,
        openingTime: input.openingTime,
        closingTime: input.closingTime,
        timezone: input.timezone ?? "Asia/Kolkata",
        members: {
          create: {
            userId: ownerId,
            role: "OWNER",
            status: "ACTIVE",
          },
        },
        operatingHours: {
          create: Array.from({ length: 7 }, (_, dayOfWeek) => ({
            dayOfWeek,
            openingTime: input.openingTime,
            closingTime: input.closingTime,
            isClosed: false,
          })),
        },
      },
    });
    return restaurant;
  });
}

export async function updateRestaurant(
  prisma: PrismaClient,
  restaurantId: string,
  userId: string,
  input: Partial<CreateRestaurantInput> & { isActive?: boolean },
) {
  await requireManager(prisma, restaurantId, userId);
  return prisma.restaurant.update({
    where: { id: restaurantId },
    data: input,
  });
}

export async function deactivateRestaurant(
  prisma: PrismaClient,
  restaurantId: string,
  userId: string,
) {
  await requireRestaurantRole(prisma, restaurantId, userId, "OWNER");
  return prisma.restaurant.update({
    where: { id: restaurantId },
    data: { isActive: false },
  });
}

export async function setOperatingHours(
  prisma: PrismaClient,
  restaurantId: string,
  userId: string,
  days: Array<{
    dayOfWeek: number;
    openingTime: string;
    closingTime: string;
    isClosed?: boolean;
  }>,
) {
  await requireManager(prisma, restaurantId, userId);

  for (const day of days) {
    if (day.dayOfWeek < 0 || day.dayOfWeek > 6) {
      throw new DomainError(400, "dayOfWeek must be 0-6");
    }
    await prisma.restaurantOperatingHours.upsert({
      where: {
        restaurantId_dayOfWeek: {
          restaurantId,
          dayOfWeek: day.dayOfWeek,
        },
      },
      update: {
        openingTime: day.openingTime,
        closingTime: day.closingTime,
        isClosed: day.isClosed ?? false,
      },
      create: {
        restaurantId,
        dayOfWeek: day.dayOfWeek,
        openingTime: day.openingTime,
        closingTime: day.closingTime,
        isClosed: day.isClosed ?? false,
      },
    });
  }

  return prisma.restaurantOperatingHours.findMany({
    where: { restaurantId },
    orderBy: { dayOfWeek: "asc" },
  });
}
