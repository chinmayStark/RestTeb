import type {
  FloorElementType,
  FloorUnit,
  Prisma,
  PrismaClient,
  TableSection,
  TableShape,
  TableType,
} from "../generated/prisma/client.js";
import { requireManager, requireStaff } from "./authz";
import { DomainError, assertFound } from "./errors";
import { getFloorPlan } from "./table.service";

export type BoundaryPoint = { x: number; y: number };

export type LayoutElementInput = {
  id?: string;
  elementType: FloorElementType;
  label?: string | null;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  properties?: Record<string, unknown> | null;
};

export type LayoutTableInput = {
  id?: string;
  tableNumber: string;
  seatingCapacity: number;
  section?: TableSection;
  tableType?: TableType;
  shape?: TableShape;
  status?: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
  positionX: number;
  positionY: number;
  width: number;
  height: number;
  rotation?: number;
};

export async function listFloors(
  prisma: PrismaClient,
  restaurantId: string,
  userId: string,
) {
  await requireStaff(prisma, restaurantId, userId);
  return prisma.restaurantFloor.findMany({
    where: { restaurantId, isActive: true },
    orderBy: { createdAt: "asc" },
  });
}

export async function createFloor(
  prisma: PrismaClient,
  restaurantId: string,
  userId: string,
  input: {
    name: string;
    description?: string;
    width?: number;
    height?: number;
    unit?: FloorUnit;
    gridSize?: number;
    backgroundColor?: string;
    boundary?: BoundaryPoint[];
  },
) {
  await requireManager(prisma, restaurantId, userId);
  assertFound(
    await prisma.restaurant.findUnique({ where: { id: restaurantId } }),
    "Restaurant not found",
  );

  return prisma.restaurantFloor.create({
    data: {
      restaurantId,
      name: input.name,
      description: input.description,
      width: input.width ?? 40,
      height: input.height ?? 30,
      unit: input.unit ?? "METER",
      gridSize: input.gridSize ?? 1,
      backgroundColor: input.backgroundColor ?? "#F8F6F0",
      boundary: input.boundary ?? [
        { x: 0, y: 0 },
        { x: input.width ?? 40, y: 0 },
        { x: input.width ?? 40, y: input.height ?? 30 },
        { x: 0, y: input.height ?? 30 },
      ],
    },
  });
}

export async function getFloor(
  prisma: PrismaClient,
  floorId: string,
  userId: string,
) {
  const floor = assertFound(
    await prisma.restaurantFloor.findUnique({
      where: { id: floorId },
      include: {
        elements: true,
        tables: { orderBy: { tableNumber: "asc" } },
      },
    }),
    "Floor not found",
  );
  await requireStaff(prisma, floor.restaurantId, userId);
  return floor;
}

export async function updateFloorMeta(
  prisma: PrismaClient,
  floorId: string,
  userId: string,
  input: {
    name?: string;
    description?: string | null;
    width?: number;
    height?: number;
    gridSize?: number;
    backgroundColor?: string | null;
    boundary?: BoundaryPoint[];
    isActive?: boolean;
  },
) {
  const floor = assertFound(
    await prisma.restaurantFloor.findUnique({ where: { id: floorId } }),
    "Floor not found",
  );
  await requireManager(prisma, floor.restaurantId, userId);

  return prisma.restaurantFloor.update({
    where: { id: floorId },
    data: {
      name: input.name,
      description: input.description,
      width: input.width,
      height: input.height,
      gridSize: input.gridSize,
      backgroundColor: input.backgroundColor,
      boundary: input.boundary,
      isActive: input.isActive,
    },
  });
}

export async function deleteFloor(
  prisma: PrismaClient,
  floorId: string,
  userId: string,
) {
  const floor = assertFound(
    await prisma.restaurantFloor.findUnique({ where: { id: floorId } }),
    "Floor not found",
  );
  await requireManager(prisma, floor.restaurantId, userId);

  return prisma.restaurantFloor.update({
    where: { id: floorId },
    data: { isActive: false },
  });
}

export async function getFloorLayout(
  prisma: PrismaClient,
  floorId: string,
  userId: string,
) {
  return getFloor(prisma, floorId, userId);
}

export async function saveFloorLayout(
  prisma: PrismaClient,
  floorId: string,
  userId: string,
  input: {
    expectedVersion: number;
    width?: number;
    height?: number;
    gridSize?: number;
    boundary?: BoundaryPoint[];
    elements: LayoutElementInput[];
    tables: LayoutTableInput[];
  },
) {
  const floor = assertFound(
    await prisma.restaurantFloor.findUnique({ where: { id: floorId } }),
    "Floor not found",
  );
  await requireManager(prisma, floor.restaurantId, userId);

  if (floor.version !== input.expectedVersion) {
    throw new DomainError(
      409,
      "Floor plan was updated elsewhere. Reload and try again.",
    );
  }

  for (const table of input.tables) {
    if (!table.tableNumber?.trim()) {
      throw new DomainError(400, "Every table needs a table number");
    }
    if (table.seatingCapacity < 1) {
      throw new DomainError(400, "Seating capacity must be >= 1");
    }
  }

  return prisma.$transaction(async (tx) => {
    const existingTables = await tx.restaurantTable.findMany({
      where: { floorId },
    });
    const incomingIds = new Set(
      input.tables.filter((t) => t.id).map((t) => t.id as string),
    );

    for (const existing of existingTables) {
      if (!incomingIds.has(existing.id)) {
        const blocked = await hasBlockingBookings(tx as unknown as PrismaClient, existing.id);
        if (blocked) {
          await tx.restaurantTable.update({
            where: { id: existing.id },
            data: { floorId: null, status: "INACTIVE" },
          });
        } else {
          await tx.restaurantTable.delete({ where: { id: existing.id } });
        }
      }
    }

    await tx.floorPlanElement.deleteMany({ where: { floorId } });

    if (input.elements.length > 0) {
      await tx.floorPlanElement.createMany({
        data: input.elements.map((el) => ({
          floorId,
          elementType: el.elementType,
          label: el.label ?? null,
          x: el.x,
          y: el.y,
          width: el.width,
          height: el.height,
          rotation: el.rotation ?? 0,
          properties:
            el.properties == null
              ? undefined
              : (el.properties as Prisma.InputJsonValue),
        })),
      });
    }

    for (const table of input.tables) {
      if (table.id) {
        await tx.restaurantTable.update({
          where: { id: table.id },
          data: {
            floorId,
            tableNumber: table.tableNumber,
            seatingCapacity: table.seatingCapacity,
            section: table.section ?? "INDOOR",
            tableType: table.tableType ?? "REGULAR",
            shape: table.shape ?? "RECTANGLE",
            status: table.status ?? "ACTIVE",
            positionX: table.positionX,
            positionY: table.positionY,
            width: table.width,
            height: table.height,
            rotation: table.rotation ?? 0,
          },
        });
      } else {
        await tx.restaurantTable.create({
          data: {
            restaurantId: floor.restaurantId,
            floorId,
            tableNumber: table.tableNumber,
            seatingCapacity: table.seatingCapacity,
            section: table.section ?? "INDOOR",
            tableType: table.tableType ?? "REGULAR",
            shape: table.shape ?? "RECTANGLE",
            status: table.status ?? "ACTIVE",
            positionX: table.positionX,
            positionY: table.positionY,
            width: table.width,
            height: table.height,
            rotation: table.rotation ?? 0,
          },
        });
      }
    }

    return tx.restaurantFloor.update({
      where: { id: floorId },
      data: {
        width: input.width ?? floor.width,
        height: input.height ?? floor.height,
        gridSize: input.gridSize ?? floor.gridSize,
        boundary: input.boundary ?? undefined,
        version: { increment: 1 },
      },
      include: {
        elements: true,
        tables: { orderBy: { tableNumber: "asc" } },
      },
    });
  });
}

async function hasBlockingBookings(prisma: PrismaClient, tableId: string) {
  const now = new Date();
  const [futureSlot, activeSession] = await Promise.all([
    prisma.tableBookingSlot.findFirst({
      where: {
        tableId,
        status: "ACTIVE",
        endAt: { gt: now },
        reservation: {
          status: { in: ["PENDING", "CONFIRMED"] },
        },
      },
    }),
    prisma.tableSession.findFirst({
      where: { tableId, status: "ACTIVE" },
    }),
  ]);
  return Boolean(futureSlot || activeSession);
}

export async function getFloorAvailability(
  prisma: PrismaClient,
  floorId: string,
  userId: string,
  at: Date = new Date(),
) {
  const floor = assertFound(
    await prisma.restaurantFloor.findUnique({ where: { id: floorId } }),
    "Floor not found",
  );
  await requireStaff(prisma, floor.restaurantId, userId);

  const plan = await getFloorPlan(prisma, floor.restaurantId, at);
  const floorTables = await prisma.restaurantTable.findMany({
    where: { floorId },
  });
  const floorIds = new Set(floorTables.map((t) => t.id));

  return plan
    .filter((t) => floorIds.has(t.id))
    .map((t) => ({
      tableId: t.id,
      tableNumber: t.tableNumber,
      computedState: t.computedState,
      activeSession: t.activeSession
        ? {
            seatedAt: t.activeSession.seatedAt,
            expectedReleaseAt: t.activeSession.expectedReleaseAt,
          }
        : null,
      currentSlot: t.currentSlot
        ? {
            startAt: t.currentSlot.startAt,
            endAt: t.currentSlot.endAt,
            reservationId: t.currentSlot.reservationId,
          }
        : null,
    }));
}
