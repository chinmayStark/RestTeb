import { inviteStaff, prisma } from "@repo/database";
import { z } from "zod";
import { handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

type Ctx = { params: Promise<{ restaurantId: string }> };

const schema = z.object({
  email: z.string().email(),
  role: z.enum(["MANAGER", "WAITER"]),
});

export async function POST(req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { restaurantId } = await ctx.params;
    const body = schema.parse(await req.json());
    const member = await inviteStaff(prisma, restaurantId, user.id, body);
    return jsonOk(member, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
