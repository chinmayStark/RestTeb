import { deleteFloor, DomainError, getFloor, prisma, updateFloorMeta } from "@repo/database";
import { z } from "zod";
import { handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

type Ctx = { params: Promise<{ restaurantId: string; floorId: string }> };

const patchSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  width: z.number().positive().optional(),
  height: z.number().positive().optional(),
  gridSize: z.number().positive().optional(),
  backgroundColor: z.string().nullable().optional(),
  boundary: z.array(z.object({ x: z.number(), y: z.number() })).optional(),
  isActive: z.boolean().optional(),
});

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { restaurantId, floorId } = await ctx.params;
    const floor = await getFloor(prisma, floorId, user.id);
    if (floor.restaurantId !== restaurantId) {
      throw new DomainError(404, "Floor not found");
    }
    return jsonOk(floor);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PATCH(req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { floorId } = await ctx.params;
    const body = patchSchema.parse(await req.json());
    return jsonOk(await updateFloorMeta(prisma, floorId, user.id, body));
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { floorId } = await ctx.params;
    return jsonOk(await deleteFloor(prisma, floorId, user.id));
  } catch (err) {
    return handleRouteError(err);
  }
}
