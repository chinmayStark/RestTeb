import { createRestaurant, listRestaurants, prisma } from "@repo/database";
import { z } from "zod";
import {
  emitSocketEvents,
  handleRouteError,
  jsonOk,
  requireSessionUser,
} from "@/lib/api";

const createSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  address: z.string().min(1),
  phone: z.string().min(1),
  email: z.string().email(),
  openingTime: z.string().min(1),
  closingTime: z.string().min(1),
  timezone: z.string().optional(),
});

export async function GET() {
  try {
    const data = await listRestaurants(prisma);
    return jsonOk(data);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireSessionUser();
    const body = createSchema.parse(await req.json());
    const restaurant = await createRestaurant(prisma, user.id, body);
    await emitSocketEvents([
      {
        event: "table:availability_changed",
        rooms: [`restaurant:${restaurant.id}`],
        data: { restaurantId: restaurant.id },
      },
    ]);
    return jsonOk(restaurant, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
