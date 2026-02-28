import type { Request, Response } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { paths } from "../utils/paths.js";

const uploadsDir = path.join(paths.public, "uploads");

try {
  fs.mkdirSync(uploadsDir, { recursive: true });
} catch (_) {}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    const name = Date.now() + "-" + Math.random().toString(36).slice(2, 10) + ext;
    cb(null, name);
  },
});

export const uploadMiddleware = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = /^image\/(jpeg|png|gif|webp)$/i.test(file.mimetype);
    cb(null, allowed);
  },
}).single("image");

export function handleUpload(req: Request, res: Response): void {
  if (!req.file) {
    res.status(400).json({ error: "Kein Bild hochgeladen" });
    return;
  }
  const url = "/uploads/" + req.file.filename;
  res.json({ url });
}
