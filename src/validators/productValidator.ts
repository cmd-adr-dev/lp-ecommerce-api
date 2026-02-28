import { body, param, validationResult } from "express-validator";
import type { Request, Response, NextFunction } from "express";

export const createProductValidation = [
  body("name").trim().notEmpty().withMessage("name is required"),
  body("price")
    .isFloat({ min: 0 })
    .withMessage("price must be a positive number"),
  body("description").optional().isString(),
  body("imageUrl").optional().isString(),
  body("category").optional().isString(),
  body("quantity")
    .optional()
    .isInt({ min: 0 })
    .withMessage("quantity must be a non-negative integer"),
];

export const updateProductValidation = [
  param("id").isInt({ min: 1 }).withMessage("Invalid product id"),
  body("name").optional().trim().notEmpty().withMessage("name cannot be empty"),
  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("price must be a positive number"),
  body("description").optional().isString(),
  body("imageUrl").optional().isString(),
  body("category").optional().isString(),
  body("quantity")
    .optional()
    .isInt({ min: 0 })
    .withMessage("quantity must be a non-negative integer"),
];

export const productIdParamValidation = [
  param("id").isInt({ min: 1 }).withMessage("Invalid product id"),
];

export function handleValidationErrors(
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
