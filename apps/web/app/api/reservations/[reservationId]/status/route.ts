import { prisma, updateReservationStatus } from "@repo/database";
import { z } from "zod";
import { emitSocketEvents, handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

type Ctx = { params: Promise<{ reservationId: string }> };

const schema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"]),
  remarks: z.string().optional(),
});

export async function PATCH(req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { reservationId } = await ctx.params;
    const body = schema.parse(await req.json());
    const { reservation, emits } = await updateReservationStatus(
      prisma,
      reservationId,
      user.id,
      body.status,
      body.remarks,
    );
    await emitSocketEvents(emits);
    return jsonOk(reservation);
  } catch (err) {
    return handleRouteError(err);
  }
}
