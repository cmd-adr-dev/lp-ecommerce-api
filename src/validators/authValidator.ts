import { body, validationResult } from "express-validator";
import type { Request, Response, NextFunction } from "express";

export const registerValidation = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("E-Mail ist Pflicht")
    .isEmail()
    .withMessage("Ungültige E-Mail")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Passwort muss mindestens 8 Zeichen haben"),
  body("firstName").optional().trim().isString(),
  body("lastName").optional().trim().isString(),
];

export const loginValidation = [
  body("email").trim().notEmpty().withMessage("E-Mail ist Pflicht").normalizeEmail(),
  body("password").notEmpty().withMessage("Passwort ist Pflicht"),
];

export function handleAuthValidationErrors(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      error: "Validation failed",
      details: errors.array().map((e) => ({
        field: "path" in e ? e.path : "body",
        message: e.msg,
      })),
    });
    return;
  }
  next();
}
