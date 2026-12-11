import { getAvailableTables, prisma } from "@repo/database";
import { handleRouteError, jsonError, jsonOk } from "@/lib/api";

type Ctx = { params: Promise<{ restaurantId: string }> };

export async function GET(req: Request, ctx: Ctx) {
  try {
    const { restaurantId } = await ctx.params;
    const url = new URL(req.url);
    const startAt = url.searchParams.get("startAt");
    const endAt = url.searchParams.get("endAt");
    const guestCount = Number(url.searchParams.get("guestCount"));
    const preferredSection = url.searchParams.get("preferredSection") as
      | "INDOOR"
      | "OUTDOOR"
      | "ROOFTOP"
      | "BAR"
      | "PRIVATE"
      | null;

    if (!startAt || !endAt || !guestCount) {
      return jsonError("startAt, endAt and guestCount are required");
    }

    const data = await getAvailableTables(prisma, {
      restaurantId,
      startAt: new Date(startAt),
      endAt: new Date(endAt),
      guestCount,
      preferredSection: preferredSection ?? undefined,
    });
    return jsonOk(data);
  } catch (err) {
    return handleRouteError(err);
  }
}
