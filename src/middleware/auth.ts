import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/index.js";

export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const adminSecret = (process.env.ADMIN_SECRET ?? "").trim();
  const authHeader = req.headers.authorization;
  const cookieToken = req.cookies?.admin;
  const token = (typeof authHeader === "string" && authHeader.startsWith("Bearer "))
    ? authHeader.slice(7).trim()
    : (typeof cookieToken === "string" ? cookieToken.trim() : "");

  if (!adminSecret || !token || token !== adminSecret) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
};

export interface JwtPayload {
  userId: number;
}

/** Setzt req.userId wenn gültiger JWT (Cookie "session" oder Bearer). Schlägt nicht fehl wenn kein Token. */
export function optionalUser(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const token =
    req.cookies?.session ||
    (typeof req.headers.authorization === "string" && req.headers.authorization.startsWith("Bearer ")
      ? req.headers.authorization.slice(7).trim()
      : "");
  if (!token) {
    next();
    return;
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;
    (req as Request & { userId?: number }).userId = payload.userId;
  } catch {
    // Token ungültig/abgelaufen – ignorieren, User bleibt unauthentifiziert
  }
  next();
}

/** Verlangt gültigen JWT (Cookie "session" oder Bearer). Setzt req.userId, sonst 401. */
export function requireUser(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const token =
    req.cookies?.session ||
    (typeof req.headers.authorization === "string" && req.headers.authorization.startsWith("Bearer ")
      ? req.headers.authorization.slice(7).trim()
      : "");
  if (!token) {
    res.status(401).json({ error: "Login erforderlich" });
    return;
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;
    (req as Request & { userId?: number }).userId = payload.userId;
    next();
  } catch {
    res.status(401).json({ error: "Session abgelaufen oder ungültig" });
  }
}
