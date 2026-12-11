import {
  deactivateRestaurant,
  getRestaurant,
  prisma,
  updateRestaurant,
} from "@repo/database";
import { z } from "zod";
import { handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

type Ctx = { params: Promise<{ restaurantId: string }> };

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  address: z.string().min(1).optional(),
  phone: z.string().min(1).optional(),
  email: z.string().email().optional(),
  openingTime: z.string().optional(),
  closingTime: z.string().optional(),
  timezone: z.string().optional(),
  isActive: z.boolean().optional(),
});

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const { restaurantId } = await ctx.params;
    const data = await getRestaurant(prisma, restaurantId);
    return jsonOk(data);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PUT(req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { restaurantId } = await ctx.params;
    const body = updateSchema.parse(await req.json());
    const data = await updateRestaurant(prisma, restaurantId, user.id, body);
    return jsonOk(data);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  try {
    const user = await requireSessionUser();
    const { restaurantId } = await ctx.params;
    const data = await deactivateRestaurant(prisma, restaurantId, user.id);
    return jsonOk(data);
  } catch (err) {
    return handleRouteError(err);
  }
}
