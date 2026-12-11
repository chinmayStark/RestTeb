import { prisma, updateWaitlistStatus } from "@repo/database";
import { z } from "zod";
import { emitSocketEvents, handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

type Ctx = { params: Promise<{ waitlistId: string }> };

const schema = z.object({
  status: z.enum(["WAITING", "NOTIFIED", "BOOKED", "EXPIRED", "CANCELLED"]),
});

export async function PATCH(req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { waitlistId } = await ctx.params;
    const body = schema.parse(await req.json());
    const { entry, emits } = await updateWaitlistStatus(
      prisma,
      waitlistId,
      user.id,
      body.status,
    );
    await emitSocketEvents(emits);
    return jsonOk(entry);
  } catch (err) {
    return handleRouteError(err);
  }
}
