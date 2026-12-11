import type { Request, Response } from "express";
import { env } from "../config/env.js";
import { emitToRooms } from "../socket/index.js";

type EmitItem = {
  event: string;
  rooms: string[];
  data: Record<string, unknown>;
};

export function postEmit(req: Request, res: Response): void {
  const secret = req.header("x-internal-secret");
  if (secret !== env.internalEmitSecret) {
    res.status(401).json({ success: false, message: "Unauthorized" });
    return;
  }

  const emits = (req.body?.emits ?? []) as EmitItem[];
  if (!Array.isArray(emits)) {
    res.status(400).json({ success: false, message: "emits must be an array" });
    return;
  }

  for (const item of emits) {
    if (!item?.event || !Array.isArray(item.rooms)) continue;
    emitToRooms(item.rooms, item.event, item.data ?? {});
  }

  res.status(200).json({ success: true, data: { count: emits.length } });
}
