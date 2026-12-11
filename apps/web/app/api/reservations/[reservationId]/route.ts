import { getReservation, prisma } from "@repo/database";
import { handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

type Ctx = { params: Promise<{ reservationId: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { reservationId } = await ctx.params;
    return jsonOk(await getReservation(prisma, reservationId, user.id));
  } catch (err) {
    return handleRouteError(err);
  }
}
