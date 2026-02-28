import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { JWT_SECRET, JWT_EXPIRES_IN } from "../config/index.js";
import { sendError, sendErrorUnknown } from "../utils/errorResponse.js";

const SALT_ROUNDS = 10;

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { email, password, firstName, lastName } = req.body;
    const emailNorm = (email as string)?.trim().toLowerCase();
    if (!emailNorm) {
      sendError(res, 400, "E-Mail ist Pflicht");
      return;
    }
    if (!password || typeof password !== "string" || password.length < 8) {
      sendError(res, 400, "Passwort muss mindestens 8 Zeichen haben");
      return;
    }
    const existing = await User.findOne({ where: { email: emailNorm } });
    if (existing) {
      sendError(res, 409, "E-Mail bereits registriert");
      return;
    }
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({
      email: emailNorm,
      passwordHash,
      firstName: (firstName as string)?.trim() || null,
      lastName: (lastName as string)?.trim() || null,
    });
    const token = jwt.sign(
      { userId: user.id },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions
    );
    setSessionCookie(res, token);
    res.status(201).json({
      user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName },
    });
  } catch (error) {
    sendErrorUnknown(res, error);
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;
    const emailNorm = (email as string)?.trim().toLowerCase();
    if (!emailNorm || !password) {
      sendError(res, 400, "E-Mail und Passwort erforderlich");
      return;
    }
    const user = await User.findOne({ where: { email: emailNorm } });
    if (!user?.passwordHash) {
      sendError(res, 401, "Ungültige Anmeldedaten");
      return;
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      sendError(res, 401, "Ungültige Anmeldedaten");
      return;
    }
    const token = jwt.sign(
      { userId: user.id },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions
    );
    setSessionCookie(res, token);
    res.json({
      user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName },
    });
  } catch (error) {
    sendErrorUnknown(res, error);
  }
}

export function logout(_req: Request, res: Response): void {
  res.clearCookie("session", {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  res.json({ ok: true });
}

function setSessionCookie(res: Response, token: string): void {
  res.cookie("session", token, {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}
