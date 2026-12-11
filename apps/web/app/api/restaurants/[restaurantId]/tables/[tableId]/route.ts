import { deleteTable, prisma, updateTable } from "@repo/database";
import { z } from "zod";
import { emitSocketEvents, handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

type Ctx = { params: Promise<{ restaurantId: string; tableId: string }> };

const updateSchema = z.object({
  tableNumber: z.string().min(1).optional(),
  seatingCapacity: z.number().int().positive().optional(),
  section: z.enum(["INDOOR", "OUTDOOR", "ROOFTOP", "BAR", "PRIVATE"]).optional(),
  tableType: z.enum(["REGULAR", "VIP", "BOOTH"]).optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "MAINTENANCE"]).optional(),
});

export async function PUT(req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { restaurantId, tableId } = await ctx.params;
    const body = updateSchema.parse(await req.json());
    const table = await updateTable(prisma, restaurantId, tableId, user.id, body);
    if (body.status) {
      await emitSocketEvents([
        {
          event: "table:availability_changed",
          rooms: [`restaurant:${restaurantId}`],
          data: { restaurantId, tableIds: [tableId] },
        },
      ]);
    }
    return jsonOk(table);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { restaurantId, tableId } = await ctx.params;
    const data = await deleteTable(prisma, restaurantId, tableId, user.id);
    return jsonOk(data);
  } catch (err) {
    return handleRouteError(err);
  }
}
