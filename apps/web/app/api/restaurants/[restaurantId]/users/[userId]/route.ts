import { prisma, removeStaff, updateStaffRole } from "@repo/database";
import { z } from "zod";
import { handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

type Ctx = { params: Promise<{ restaurantId: string; userId: string }> };

const roleSchema = z.object({
  role: z.enum(["MANAGER", "WAITER"]),
});

export async function PUT(req: Request, ctx: Ctx) {
  try {
    const actor = await requireSessionUser();
    const { restaurantId, userId } = await ctx.params;
    const body = roleSchema.parse(await req.json());
    const data = await updateStaffRole(prisma, restaurantId, userId, actor.id, body.role);
    return jsonOk(data);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  try {
    const actor = await requireSessionUser();
    const { restaurantId, userId } = await ctx.params;
    const data = await removeStaff(prisma, restaurantId, userId, actor.id);
    return jsonOk(data);
  } catch (err) {
    return handleRouteError(err);
  }
}
