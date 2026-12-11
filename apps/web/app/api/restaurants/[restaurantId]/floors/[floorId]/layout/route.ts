import { DomainError, getFloorLayout, prisma, saveFloorLayout } from "@repo/database";
import { z } from "zod";
import { emitSocketEvents, handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

type Ctx = { params: Promise<{ restaurantId: string; floorId: string }> };

const elementSchema = z.object({
  id: z.string().uuid().optional(),
  elementType: z.enum([
    "WALL",
    "DOOR",
    "WINDOW",
    "ENTRANCE",
    "EXIT",
    "DECORATION",
    "AREA",
    "OBSTACLE",
    "COUNTER",
    "BAR",
    "RECEPTION",
  ]),
  label: z.string().nullable().optional(),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  rotation: z.number().optional(),
  properties: z.record(z.string(), z.unknown()).nullable().optional(),
});

const tableSchema = z.object({
  id: z.string().uuid().optional(),
  tableNumber: z.string().min(1),
  seatingCapacity: z.number().int().positive(),
  section: z.enum(["INDOOR", "OUTDOOR", "ROOFTOP", "BAR", "PRIVATE"]).optional(),
  tableType: z.enum(["REGULAR", "VIP", "BOOTH"]).optional(),
  shape: z.enum(["SQUARE", "RECTANGLE", "ROUND", "OVAL"]).optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "MAINTENANCE"]).optional(),
  positionX: z.number(),
  positionY: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  rotation: z.number().optional(),
});

const saveSchema = z.object({
  expectedVersion: z.number().int().positive(),
  width: z.number().positive().optional(),
  height: z.number().positive().optional(),
  gridSize: z.number().positive().optional(),
  boundary: z.array(z.object({ x: z.number(), y: z.number() })).optional(),
  elements: z.array(elementSchema),
  tables: z.array(tableSchema),
});

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { restaurantId, floorId } = await ctx.params;
    const floor = await getFloorLayout(prisma, floorId, user.id);
    if (floor.restaurantId !== restaurantId) {
      throw new DomainError(404, "Floor not found");
    }
    return jsonOk(floor);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PUT(req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { restaurantId, floorId } = await ctx.params;
    const body = saveSchema.parse(await req.json());
    const existing = await getFloorLayout(prisma, floorId, user.id);
    if (existing.restaurantId !== restaurantId) {
      throw new DomainError(404, "Floor not found");
    }

    const floor = await saveFloorLayout(prisma, floorId, user.id, body);

    await emitSocketEvents([
      {
        event: "floor:layout_updated",
        rooms: [`restaurant:${restaurantId}:staff`, `restaurant:${restaurantId}:managers`],
        data: { restaurantId, floorId, version: floor.version },
      },
      {
        event: "table:availability_changed",
        rooms: [`restaurant:${restaurantId}`, `restaurant:${restaurantId}:staff`],
        data: { restaurantId, reason: "floor_layout_saved" },
      },
    ]);

    return jsonOk(floor);
  } catch (err) {
    return handleRouteError(err);
  }
}
