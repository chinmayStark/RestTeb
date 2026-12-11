import { DomainError, getFloorAvailability, prisma } from "@repo/database";
import { handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

type Ctx = { params: Promise<{ restaurantId: string; floorId: string }> };

export async function GET(req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { restaurantId, floorId } = await ctx.params;
    const atParam = new URL(req.url).searchParams.get("at");
    const at = atParam ? new Date(atParam) : new Date();
    if (Number.isNaN(at.getTime())) {
      throw new DomainError(400, "Invalid at timestamp");
    }

    const floor = await prisma.restaurantFloor.findUnique({ where: { id: floorId } });
    if (!floor || floor.restaurantId !== restaurantId) {
      throw new DomainError(404, "Floor not found");
    }

    return jsonOk(await getFloorAvailability(prisma, floorId, user.id, at));
  } catch (err) {
    return handleRouteError(err);
  }
}
