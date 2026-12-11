import { prisma, releaseTable } from "@repo/database";
import { emitSocketEvents, handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

type Ctx = { params: Promise<{ tableId: string }> };

export async function POST(_req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { tableId } = await ctx.params;
    const { session, emits } = await releaseTable(prisma, tableId, user.id);
    await emitSocketEvents(emits);
    return jsonOk(session);
  } catch (err) {
    return handleRouteError(err);
  }
}
