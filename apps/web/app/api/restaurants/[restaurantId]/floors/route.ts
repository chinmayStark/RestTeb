import { createFloor, listFloors, prisma } from "@repo/database";
import { z } from "zod";
import { handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

type Ctx = { params: Promise<{ restaurantId: string }> };

const createSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  width: z.number().positive().optional(),
  height: z.number().positive().optional(),
  unit: z.enum(["METER", "PIXEL"]).optional(),
  gridSize: z.number().positive().optional(),
  backgroundColor: z.string().optional(),
  boundary: z
    .array(z.object({ x: z.number(), y: z.number() }))
    .optional(),
});

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { restaurantId } = await ctx.params;
    return jsonOk(await listFloors(prisma, restaurantId, user.id));
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { restaurantId } = await ctx.params;
    const body = createSchema.parse(await req.json());
    const floor = await createFloor(prisma, restaurantId, user.id, body);
    return jsonOk(floor, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
