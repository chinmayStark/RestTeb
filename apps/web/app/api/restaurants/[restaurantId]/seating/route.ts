import { getFloorPlan, listSeating, prisma, requireStaff } from "@repo/database";
import { handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

type Ctx = { params: Promise<{ restaurantId: string }> };

export async function GET(req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { restaurantId } = await ctx.params;
    await requireStaff(prisma, restaurantId, user.id);
    const url = new URL(req.url);
    if (url.searchParams.get("floor") === "1") {
      return jsonOk(await getFloorPlan(prisma, restaurantId));
    }
    return jsonOk(await listSeating(prisma, restaurantId, user.id));
  } catch (err) {
    return handleRouteError(err);
  }
}
