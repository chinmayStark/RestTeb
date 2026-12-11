"use client";

import { io, type Socket } from "socket.io-client";

let socket: Socket | null = null;

export async function getSocket(): Promise<Socket> {
  if (socket?.connected) return socket;

  const res = await fetch("/api/socket-token");
  const json = (await res.json()) as {
    success: boolean;
    data?: { token: string };
    message?: string;
  };

  if (!json.success || !json.data?.token) {
    throw new Error(json.message ?? "Failed to get socket token");
  }

  const url = process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:4000";
  socket = io(url, {
    auth: { token: json.data.token },
    transports: ["websocket", "polling"],
    reconnection: true,
  });

  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}
