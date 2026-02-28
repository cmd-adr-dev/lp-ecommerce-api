import { body } from "express-validator";
import type { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";

function isValidHttpUrl(s: string): boolean {
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export const checkoutValidation = [
  body("successUrl")
    .trim()
    .notEmpty()
    .withMessage("successUrl is required")
    .custom((value) => {
      if (!isValidHttpUrl(value)) {
        throw new Error("successUrl must be a valid http or https URL");
      }
      return true;
    }),
  body("cancelUrl")
    .trim()
    .notEmpty()
    .withMessage("cancelUrl is required")
    .custom((value) => {
      if (!isValidHttpUrl(value)) {
        throw new Error("cancelUrl must be a valid http or https URL");
      }
      return true;
    }),
  body("guestSessionId").optional().isString(),
];

export function handleCheckoutValidationErrors(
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
