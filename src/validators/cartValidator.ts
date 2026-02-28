import { body, param, validationResult } from "express-validator";
import type { Request, Response, NextFunction } from "express";

export const addToCartValidation = [
  body("productId")
    .isInt({ min: 1 })
    .withMessage("productId must be a positive integer"),
  body("quantity")
    .isInt({ min: 1 })
    .withMessage("quantity must be at least 1"),
  body("guestSessionId").optional().isString(),
];

export const cartItemIdParamValidation = [
  param("itemId").isInt({ min: 1 }).withMessage("Invalid cart item id"),
];

export const updateCartItemValidation = [
  ...cartItemIdParamValidation,
  body("quantity")
    .isInt({ min: 0 })
    .withMessage("quantity must be 0 or positive (0 = remove)"),
];

export function handleCartValidationErrors(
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
