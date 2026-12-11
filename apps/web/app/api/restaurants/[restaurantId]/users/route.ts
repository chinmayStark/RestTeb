import { listStaff, prisma } from "@repo/database";
import { handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

type Ctx = { params: Promise<{ restaurantId: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { restaurantId } = await ctx.params;
    return jsonOk(await listStaff(prisma, restaurantId, user.id));
  } catch (err) {
    return handleRouteError(err);
  }
}
