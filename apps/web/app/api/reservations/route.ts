import { createReservation, listReservations, prisma } from "@repo/database";
import { z } from "zod";
import { emitSocketEvents, handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

const createSchema = z.object({
  restaurantId: z.string().min(1),
  customerId: z.string().min(1).optional(),
  startAt: z.string(),
  endAt: z.string(),
  guestCount: z.number().int().positive(),
  specialRequests: z.string().optional(),
  preferredSection: z
    .enum(["INDOOR", "OUTDOOR", "ROOFTOP", "BAR", "PRIVATE"])
    .optional(),
  asManager: z.boolean().optional(),
});

export async function GET(req: Request) {
  try {
    const user = await requireSessionUser();
    const url = new URL(req.url);
    const restaurantId = url.searchParams.get("restaurantId") ?? undefined;
    const customerId = url.searchParams.get("mine") === "1" ? user.id : undefined;
    const date = url.searchParams.get("date");
    const data = await listReservations(prisma, user.id, {
      restaurantId,
      customerId: customerId ?? (!restaurantId ? user.id : undefined),
      date: date ? new Date(date) : undefined,
    });
    return jsonOk(data);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireSessionUser();
    const body = createSchema.parse(await req.json());
    const { reservation, emits } = await createReservation(prisma, {
      restaurantId: body.restaurantId,
      customerId: body.customerId ?? user.id,
      startAt: new Date(body.startAt),
      endAt: new Date(body.endAt),
      guestCount: body.guestCount,
      specialRequests: body.specialRequests,
      preferredSection: body.preferredSection,
      createdById: user.id,
      asManager: body.asManager,
    });
    await emitSocketEvents(emits);
    return jsonOk(reservation, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
