import type { Request, Response } from "express";
import { createHealthStatus } from "../models/health.model.js";

export function getHealth(_req: Request, res: Response): void {
  res.status(200).json({
    success: true,
    data: createHealthStatus(),
  });
}
