import jwt from "jsonwebtoken";
import { handleRouteError, jsonError, jsonOk, requireSessionUser } from "@/lib/api";

export async function GET() {
  try {
    const user = await requireSessionUser();
    const secret = process.env.AUTH_SECRET;
    if (!secret) {
      return jsonError("AUTH_SECRET missing", 500);
    }

    const token = jwt.sign(
      { sub: user.id, email: user.email },
      secret,
      { expiresIn: "2h" },
    );

    return jsonOk({ token });
  } catch (err) {
    return handleRouteError(err);
  }
}
