import type { Response } from "express";

export function sendError(
  res: Response,
  statusCode: number,
  message: string
): void {
  res.status(statusCode).json({ error: message });
}

export function sendErrorUnknown(res: Response, error: unknown): void {
  const message =
    error instanceof Error ? error.message : String(error);
  res.status(500).json({ error: message });
}
