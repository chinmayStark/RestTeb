import { joinWaitlist, listWaitlist, prisma } from "@repo/database";
import { z } from "zod";
import { emitSocketEvents, handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

type Ctx = { params: Promise<{ restaurantId: string }> };

const schema = z.object({
  guestCount: z.number().int().positive(),
  preferredDate: z.string(),
  preferredStartTime: z.string(),
});

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { restaurantId } = await ctx.params;
    return jsonOk(await listWaitlist(prisma, restaurantId, user.id));
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { restaurantId } = await ctx.params;
    const body = schema.parse(await req.json());
    const preferredDate = new Date(body.preferredDate);
    preferredDate.setHours(0, 0, 0, 0);
    const { entry, emits } = await joinWaitlist(prisma, {
      restaurantId,
      customerId: user.id,
      guestCount: body.guestCount,
      preferredDate,
      preferredStartTime: new Date(body.preferredStartTime),
    });
    await emitSocketEvents(emits);
    return jsonOk(entry, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
