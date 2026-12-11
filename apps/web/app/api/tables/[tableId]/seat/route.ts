import { prisma, seatTable } from "@repo/database";
import { z } from "zod";
import { emitSocketEvents, handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

type Ctx = { params: Promise<{ tableId: string }> };

const schema = z.object({
  reservationId: z.string().uuid().optional(),
  expectedReleaseAt: z.string().optional(),
});

export async function POST(req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { tableId } = await ctx.params;
    const body = schema.parse(await req.json().catch(() => ({})));
    const { session, emits } = await seatTable(prisma, {
      tableId,
      actorId: user.id,
      reservationId: body.reservationId,
      expectedReleaseAt: body.expectedReleaseAt
        ? new Date(body.expectedReleaseAt)
        : undefined,
    });
    await emitSocketEvents(emits);
    return jsonOk(session, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
