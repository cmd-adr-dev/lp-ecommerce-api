import type { Request, Response } from "express";
import { Op } from "sequelize";
import { User } from "../models/User.js";
import { Order } from "../models/Order.js";
import { OrderItem } from "../models/OrderItem.js";
import { sendError, sendErrorUnknown } from "../utils/errorResponse.js";

function getUserId(req: Request): number | undefined {
  return (req as Request & { userId?: number }).userId;
}

/** GET /api/me – Profil des eingeloggten Users (ohne Passwort) */
export async function getProfile(req: Request, res: Response): Promise<void> {
  try {
    const userId = getUserId(req);
    if (!userId) {
      sendError(res, 401, "Login erforderlich");
      return;
    }
    const user = await User.findByPk(userId, {
      attributes: { exclude: ["passwordHash"] },
    });
    if (!user) {
      sendError(res, 404, "User nicht gefunden");
      return;
    }
    res.json(user);
  } catch (error) {
    sendErrorUnknown(res, error);
  }
}

/** GET /api/me/orders – Alle Bestellungen des Users */
export async function listMyOrders(req: Request, res: Response): Promise<void> {
  try {
    const userId = getUserId(req);
    if (!userId) {
      sendError(res, 401, "Login erforderlich");
      return;
    }
    const orders = await Order.findAll({
      where: { userId },
      order: [["createdAt", "DESC"]],
      include: [{ model: OrderItem, as: "orderItems" }],
    });
    res.json(orders);
  } catch (error) {
    sendErrorUnknown(res, error);
  }
}

/** GET /api/me/orders/active – Bestellungen mit Status pending oder paid (noch nicht versandt) */
export async function listMyOrdersActive(req: Request, res: Response): Promise<void> {
  try {
    const userId = getUserId(req);
    if (!userId) {
      sendError(res, 401, "Login erforderlich");
      return;
    }
    const orders = await Order.findAll({
      where: { userId, status: { [Op.in]: ["pending", "paid"] } },
      order: [["createdAt", "DESC"]],
      include: [{ model: OrderItem, as: "orderItems" }],
    });
    res.json(orders);
  } catch (error) {
    sendErrorUnknown(res, error);
  }
}

/** GET /api/me/orders/:id – Eine Bestellung des Users (nur eigene) */
export async function getMyOrderById(req: Request, res: Response): Promise<void> {
  try {
    const userId = getUserId(req);
    if (!userId) {
      sendError(res, 401, "Login erforderlich");
      return;
    }
    const id =
      typeof req.params.id === "string" ? req.params.id : req.params.id[0];
    const order = await Order.findOne({
      where: { id: parseInt(id, 10), userId },
      include: [{ model: OrderItem, as: "orderItems" }],
    });
    if (!order) {
      sendError(res, 404, "Bestellung nicht gefunden");
      return;
    }
    res.json(order);
  } catch (error) {
    sendErrorUnknown(res, error);
  }
}
