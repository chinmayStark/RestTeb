import { createTable, listTables, prisma } from "@repo/database";
import { z } from "zod";
import { handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

type Ctx = { params: Promise<{ restaurantId: string }> };

const createSchema = z.object({
  tableNumber: z.string().min(1),
  seatingCapacity: z.number().int().positive(),
  section: z.enum(["INDOOR", "OUTDOOR", "ROOFTOP", "BAR", "PRIVATE"]).optional(),
  tableType: z.enum(["REGULAR", "VIP", "BOOTH"]).optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "MAINTENANCE"]).optional(),
});

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const { restaurantId } = await ctx.params;
    return jsonOk(await listTables(prisma, restaurantId));
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { restaurantId } = await ctx.params;
    const body = createSchema.parse(await req.json());
    const table = await createTable(prisma, restaurantId, user.id, body);
    return jsonOk(table, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
