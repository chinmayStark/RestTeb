import type { Server as HttpServer } from "node:http";
import { getMembership, prisma } from "@repo/database";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import { env } from "../config/env.js";

export type AppSocketData = {
  userId: string;
  email?: string;
};

let io: Server | null = null;

export function getIo() {
  return io;
}

export function initSocket(httpServer: HttpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: env.clientOrigin,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    try {
      const token =
        (socket.handshake.auth?.token as string | undefined) ??
        (socket.handshake.query?.token as string | undefined);

      if (!token) {
        next(new Error("Unauthorized"));
        return;
      }

      const payload = jwt.verify(token, env.authSecret) as {
        sub?: string;
        email?: string;
      };

      if (!payload.sub) {
        next(new Error("Unauthorized"));
        return;
      }

      socket.data.userId = payload.sub;
      socket.data.email = payload.email;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId as string;

    socket.on(
      "restaurant:join",
      async (
        payload: { restaurantId: string; room?: "public" | "staff" | "managers" },
        ack?: (res: { ok: boolean; message?: string }) => void,
      ) => {
        try {
          const restaurantId = payload?.restaurantId;
          if (!restaurantId) {
            ack?.({ ok: false, message: "restaurantId required" });
            return;
          }

          const roomType = payload.room ?? "public";
          if (roomType === "public") {
            await socket.join(`restaurant:${restaurantId}`);
            ack?.({ ok: true });
            return;
          }

          const membership = await getMembership(prisma, restaurantId, userId);
          if (!membership || membership.status !== "ACTIVE") {
            ack?.({ ok: false, message: "Not a restaurant member" });
            return;
          }

          if (roomType === "staff") {
            await socket.join(`restaurant:${restaurantId}:staff`);
            ack?.({ ok: true });
            return;
          }

          if (
            roomType === "managers" &&
            (membership.role === "OWNER" || membership.role === "MANAGER")
          ) {
            await socket.join(`restaurant:${restaurantId}:managers`);
            ack?.({ ok: true });
            return;
          }

          ack?.({ ok: false, message: "Forbidden room" });
        } catch (err) {
          console.error("[socket] join error", err);
          ack?.({ ok: false, message: "Join failed" });
        }
      },
    );

    socket.on(
      "restaurant:leave",
      async (payload: { restaurantId: string }, ack?: (res: { ok: boolean }) => void) => {
        const id = payload?.restaurantId;
        if (id) {
          await socket.leave(`restaurant:${id}`);
          await socket.leave(`restaurant:${id}:staff`);
          await socket.leave(`restaurant:${id}:managers`);
        }
        ack?.({ ok: true });
      },
    );

    socket.on(
      "availability:subscribe",
      async (
        payload: { restaurantId: string },
        ack?: (res: { ok: boolean; message?: string }) => void,
      ) => {
        if (!payload?.restaurantId) {
          ack?.({ ok: false, message: "restaurantId required" });
          return;
        }
        await socket.join(`restaurant:${payload.restaurantId}`);
        ack?.({ ok: true });
      },
    );

    socket.on(
      "availability:unsubscribe",
      async (
        payload: { restaurantId: string },
        ack?: (res: { ok: boolean }) => void,
      ) => {
        if (payload?.restaurantId) {
          await socket.leave(`restaurant:${payload.restaurantId}`);
        }
        ack?.({ ok: true });
      },
    );
  });

  return io;
}

export function emitToRooms(
  rooms: string[],
  event: string,
  data: Record<string, unknown>,
) {
  if (!io) return;
  for (const room of rooms) {
    io.to(room).emit(event, data);
  }
}
