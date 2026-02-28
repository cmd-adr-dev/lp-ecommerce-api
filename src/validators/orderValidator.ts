import { param, body } from "express-validator";
import type { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";

const allowedStatuses = ["pending", "paid", "shipped"];

export const orderIdParamValidation = [
  param("id").isInt({ min: 1 }).withMessage("Invalid order id"),
];

export const updateOrderValidation = [
  param("id").isInt({ min: 1 }).withMessage("Invalid order id"),
  body("status")
    .optional()
    .isIn(allowedStatuses)
    .withMessage(`status must be one of: ${allowedStatuses.join(", ")}`),
];

export function handleOrderValidationErrors(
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
