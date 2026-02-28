import type { Request, Response } from "express";
import Stripe from "stripe";
import { STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET } from "../config/index.js";
import { Order } from "../models/Order.js";
import { OrderItem } from "../models/OrderItem.js";
import { CartItem } from "../models/CartItem.js";
import { Product } from "../models/Product.js";
import { sendError } from "../utils/errorResponse.js";
import { sendOrderConfirmation } from "../services/emailService.js";

const stripe: Stripe | null = STRIPE_SECRET_KEY
  ? new Stripe(STRIPE_SECRET_KEY, { apiVersion: "2026-02-25.clover" })
  : null;

/**
 * Stripe sendet hierher bei z.B. checkout.session.completed.
 * Route muss mit express.raw({ type: "application/json" }) eingebunden werden,
 * damit der Body für die Signaturprüfung unverändert bleibt.
 */
export async function handleStripeWebhook(
  req: Request,
  res: Response
): Promise<void> {
  if (!stripe || !STRIPE_WEBHOOK_SECRET) {
    sendError(res, 503, "Stripe webhook not configured");
    return;
  }

  const signature = req.headers["stripe-signature"];
  if (!signature || typeof signature !== "string") {
    sendError(res, 400, "Missing Stripe-Signature header");
    return;
  }

  const rawBody = req.body as Buffer;
  if (!Buffer.isBuffer(rawBody)) {
    sendError(res, 400, "Invalid body (raw buffer required)");
    return;
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid signature";
    sendError(res, 400, message);
    return;
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const cartId = session.metadata?.cartId;
    const userIdStr = session.metadata?.userId;

    try {
      const details = session.customer_details as
        | { email?: string; address?: { line1?: string; city?: string; postal_code?: string; country?: string } }
        | undefined;
      const address = details?.address;
      const email = details?.email ?? session.customer_email ?? null;

      const order = await Order.create({
        status: "paid",
        totalCents: session.amount_total ?? 0,
        stripeSessionId: session.id,
        userId: userIdStr ? parseInt(userIdStr, 10) : null,
        email,
        shippingFirstName: null,
        shippingLastName: null,
        shippingStreet: address?.line1 ?? null,
        shippingPostalCode: address?.postal_code ?? null,
        shippingCity: address?.city ?? null,
        shippingCountry: address?.country ?? null,
      });

      const createdOrderItems: OrderItem[] = [];
      if (cartId) {
        const cartItems = await CartItem.findAll({
          where: { cartId: parseInt(cartId, 10) },
          include: [{ model: Product, as: "product" }],
        });

        for (const item of cartItems) {
          const product = (item as CartItem & { product?: Product }).product;
          if (!product) continue;
          const priceCents = Math.round(Number(product.price) * 100);
          const orderItem = await OrderItem.create({
            orderId: order.id,
            productId: item.productId,
            quantity: item.quantity,
            priceCents,
            productName: product.name,
          });
          createdOrderItems.push(orderItem);
          const newQty = Math.max(0, Number(product.quantity ?? 0) - item.quantity);
          await product.update({ quantity: newQty });
        }

        await CartItem.destroy({ where: { cartId: parseInt(cartId, 10) } });
      }
      await sendOrderConfirmation(order, createdOrderItems);
    } catch (error) {
      console.error("Webhook: Order create failed", error);
      sendError(res, 500, "Order creation failed");
      return;
    }
  }

  res.status(200).json({ received: true });
}
