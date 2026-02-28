import type { Request, Response } from "express";
import { Order } from "../models/Order.js";
import { OrderItem } from "../models/OrderItem.js";
import { User } from "../models/User.js";
import { sendError, sendErrorUnknown } from "../utils/errorResponse.js";
import { sendShippingNotification } from "../services/emailService.js";

export async function listOrders(_req: Request, res: Response): Promise<void> {
  try {
    const orders = await Order.findAll({
      order: [["createdAt", "DESC"]],
      include: [
        { model: User, as: "user", attributes: ["id", "email", "firstName", "lastName"] },
        { model: OrderItem, as: "orderItems" },
      ],
    });
    res.json(orders);
  } catch (error) {
    sendErrorUnknown(res, error);
  }
}

export async function getOrderById(req: Request, res: Response): Promise<void> {
  try {
    const id =
      typeof req.params.id === "string" ? req.params.id : req.params.id[0];
    const order = await Order.findByPk(id, {
      include: [{ model: OrderItem, as: "orderItems" }],
    });
    if (!order) {
      sendError(res, 404, "Order not found");
      return;
    }
    res.json(order);
  } catch (error) {
    sendErrorUnknown(res, error);
  }
}

/** PATCH /api/orders/:id – Status aktualisieren (z.B. "pending" | "paid" | "shipped") */
export async function updateOrder(req: Request, res: Response): Promise<void> {
  try {
    const id =
      typeof req.params.id === "string" ? req.params.id : req.params.id[0];
    const order = await Order.findByPk(id);
    if (!order) {
      sendError(res, 404, "Order not found");
      return;
    }
    const { status } = req.body;
    if (status !== undefined) {
      const previousStatus = order.status;
      await order.update({ status });
      if (status === "shipped" && previousStatus !== "shipped") {
        await sendShippingNotification(order);
      }
    }
    res.json(order);
  } catch (error) {
    sendErrorUnknown(res, error);
  }
}
