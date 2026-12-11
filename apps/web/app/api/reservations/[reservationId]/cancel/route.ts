import { cancelReservation, prisma } from "@repo/database";
import { emitSocketEvents, handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

type Ctx = { params: Promise<{ reservationId: string }> };

export async function POST(_req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { reservationId } = await ctx.params;
    const { reservation, emits } = await cancelReservation(
      prisma,
      reservationId,
      user.id,
    );
    await emitSocketEvents(emits);
    return jsonOk(reservation);
  } catch (err) {
    return handleRouteError(err);
  }
}
