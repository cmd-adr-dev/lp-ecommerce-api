import type { Request, Response } from "express";
import { Product } from "../models/Product.js";
import { sendError, sendErrorUnknown } from "../utils/errorResponse.js";

export async function listProducts(_req: Request, res: Response): Promise<void> {
  try {
    const products = await Product.findAll({
      order: [["createdAt", "DESC"]],
    });
    res.json(products);
  } catch (error) {
    sendErrorUnknown(res, error);
  }
}

export async function getProductById(req: Request, res: Response): Promise<void> {
  try {
    const id =
      typeof req.params.id === "string" ? req.params.id : req.params.id[0];
    const product = await Product.findByPk(id);
    if (!product) {
      sendError(res, 404, "Product not found");
      return;
    }
    res.json(product);
  } catch (error) {
    sendErrorUnknown(res, error);
  }
}

export async function createProduct(req: Request, res: Response): Promise<void> {
  try {
    const { name, description, price, imageUrl, category, quantity } = req.body;
    const product = await Product.create({
      name,
      description: description ?? null,
      price,
      imageUrl: imageUrl ?? null,
      category: category ?? null,
      quantity: quantity ?? 0,
    });
    res.status(201).json(product);
  } catch (error) {
    sendErrorUnknown(res, error);
  }
}

export async function updateProduct(req: Request, res: Response): Promise<void> {
  try {
    const id =
      typeof req.params.id === "string" ? req.params.id : req.params.id[0];
    const product = await Product.findByPk(id);
    if (!product) {
      sendError(res, 404, "Product not found");
      return;
    }
    const { name, description, price, imageUrl, category, quantity } = req.body;
    await product.update({
      ...(name && { name }),
      ...(description !== undefined && { description }),
      ...(price !== undefined && { price }),
      ...(imageUrl !== undefined && { imageUrl }),
      ...(category !== undefined && { category }),
      ...(quantity !== undefined && { quantity }),
    });
    res.json(product);
  } catch (error) {
    sendErrorUnknown(res, error);
  }
}

export async function deleteProduct(req: Request, res: Response): Promise<void> {
  try {
    const id =
      typeof req.params.id === "string" ? req.params.id : req.params.id[0];
    const product = await Product.findByPk(id);
    if (!product) {
      sendError(res, 404, "Product not found");
      return;
    }
    await product.destroy();
    res.status(204).send();
  } catch (error) {
    sendErrorUnknown(res, error);
  }
}
