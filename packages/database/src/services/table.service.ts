import type {
  PrismaClient,
  TableSection,
  TableStatus,
  TableType,
} from "../generated/prisma/client.js";
import { requireManager } from "./authz";
import { DomainError, assertFound } from "./errors";

export type TableInput = {
  tableNumber: string;
  seatingCapacity: number;
  section?: TableSection;
  tableType?: TableType;
  status?: TableStatus;
};

export async function listTables(prisma: PrismaClient, restaurantId: string) {
  return prisma.restaurantTable.findMany({
    where: { restaurantId },
    orderBy: { tableNumber: "asc" },
  });
}

export async function createTable(
  prisma: PrismaClient,
  restaurantId: string,
  userId: string,
  input: TableInput,
) {
  await requireManager(prisma, restaurantId, userId);

  if (input.seatingCapacity < 1) {
    throw new DomainError(400, "seatingCapacity must be >= 1");
  }

  try {
    return await prisma.restaurantTable.create({
      data: {
        restaurantId,
        tableNumber: input.tableNumber,
        seatingCapacity: input.seatingCapacity,
        section: input.section ?? "INDOOR",
        tableType: input.tableType ?? "REGULAR",
        status: input.status ?? "ACTIVE",
      },
    });
  } catch {
    throw new DomainError(409, "Table number already exists for this restaurant");
  }
}

export async function updateTable(
  prisma: PrismaClient,
  restaurantId: string,
  tableId: string,
  userId: string,
  input: Partial<TableInput>,
) {
  await requireManager(prisma, restaurantId, userId);
  const table = assertFound(
    await prisma.restaurantTable.findFirst({
      where: { id: tableId, restaurantId },
    }),
    "Table not found",
  );

  return prisma.restaurantTable.update({
    where: { id: table.id },
    data: input,
  });
}

export async function deleteTable(
  prisma: PrismaClient,
  restaurantId: string,
  tableId: string,
  userId: string,
) {
  await requireManager(prisma, restaurantId, userId);
  const table = assertFound(
    await prisma.restaurantTable.findFirst({
      where: { id: tableId, restaurantId },
    }),
    "Table not found",
  );

  const activeSession = await prisma.tableSession.findFirst({
    where: { tableId: table.id, status: "ACTIVE" },
  });
  if (activeSession) {
    throw new DomainError(400, "Cannot delete a table with an active seating session");
  }

  await prisma.restaurantTable.delete({ where: { id: table.id } });
  return { id: table.id };
}

export type ComputedTableState = "AVAILABLE" | "RESERVED" | "OCCUPIED" | "MAINTENANCE";

export async function getFloorPlan(
  prisma: PrismaClient,
  restaurantId: string,
  at: Date = new Date(),
) {
  const tables = await prisma.restaurantTable.findMany({
    where: { restaurantId },
    orderBy: { tableNumber: "asc" },
  });

  const endWindow = new Date(at.getTime() + 2 * 60 * 60 * 1000);

  const [sessions, slots] = await Promise.all([
    prisma.tableSession.findMany({
      where: { status: "ACTIVE", table: { restaurantId } },
      include: { reservation: true },
    }),
    prisma.tableBookingSlot.findMany({
      where: {
        status: "ACTIVE",
        table: { restaurantId },
        startAt: { lt: endWindow },
        endAt: { gt: at },
      },
      include: { reservation: true },
    }),
  ]);

  return tables.map((table) => {
    if (table.status === "MAINTENANCE" || table.status === "INACTIVE") {
      return {
        ...table,
        computedState: "MAINTENANCE" as ComputedTableState,
        activeSession: null,
        currentSlot: null,
      };
    }

    const activeSession = sessions.find((s) => s.tableId === table.id) ?? null;
    if (activeSession) {
      return {
        ...table,
        computedState: "OCCUPIED" as ComputedTableState,
        activeSession,
        currentSlot: null,
      };
    }

    const currentSlot = slots.find((s) => s.tableId === table.id) ?? null;
    return {
      ...table,
      computedState: (currentSlot ? "RESERVED" : "AVAILABLE") as ComputedTableState,
      activeSession: null,
      currentSlot,
    };
  });
}
