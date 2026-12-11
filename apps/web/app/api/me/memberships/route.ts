import { listMembershipsForUser, prisma } from "@repo/database";
import { handleRouteError, jsonOk, requireSessionUser } from "@/lib/api";

export async function GET() {
  try {
    const user = await requireSessionUser();
    return jsonOk(await listMembershipsForUser(prisma, user.id));
  } catch (err) {
    return handleRouteError(err);
  }
}
