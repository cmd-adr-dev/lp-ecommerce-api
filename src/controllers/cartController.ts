import type { Request, Response } from "express";
import Stripe from "stripe";
import { Cart } from "../models/Cart.js";
import { CartItem } from "../models/CartItem.js";
import { Product } from "../models/Product.js";
import { STRIPE_SECRET_KEY } from "../config/index.js";
import { sendError, sendErrorUnknown } from "../utils/errorResponse.js";

const stripe: Stripe | null = STRIPE_SECRET_KEY
  ? new Stripe(STRIPE_SECRET_KEY, { apiVersion: "2026-02-25.clover" })
  : null;

/** Liefert userId (wenn später Auth) oder guestSessionId aus Header/Body/Query */
function getCartIdentity(req: Request): {
  userId?: number;
  guestSessionId?: string;
} {
  const userId = (req as Request & { userId?: number }).userId;
  const guestSessionId =
    (req.headers["x-guest-session-id"] as string)?.trim() ||
    (req.body?.guestSessionId as string)?.trim() ||
    (typeof req.query?.guestSessionId === "string" ? req.query.guestSessionId.trim() : "");
  return { userId: userId ?? undefined, guestSessionId: guestSessionId || undefined };
}

/** Cart laden oder anlegen (nach userId oder guestSessionId) */
async function getOrCreateCart(
  userId?: number,
  guestSessionId?: string
): Promise<Cart | null> {
  if (!userId && !guestSessionId) return null;
  let cart = await Cart.findOne({
    where: userId ? { userId } : { guestSessionId },
  });
  if (!cart) {
    cart = await Cart.create({
      userId: userId ?? null,
      guestSessionId: guestSessionId ?? null,
    });
  }
  return cart;
}

/** Cart mit Items und Produktinfos (ohne Auth-Requirement für GET) */
async function getCartWithItems(cartId: number) {
  const cart = await Cart.findByPk(cartId, {
    include: [
      {
        model: CartItem,
        as: "cartItems",
        include: [{ model: Product, as: "product", attributes: ["id", "name", "price", "imageUrl", "quantity"] }],
      },
    ],
  });
  return cart;
}

export async function addToCart(req: Request, res: Response): Promise<void> {
  try {
    const { userId, guestSessionId } = getCartIdentity(req);
    if (!userId && !guestSessionId) {
      sendError(res, 400, "X-Guest-Session-Id header or login required");
      return;
    }
    const { productId, quantity } = req.body;
    const product = await Product.findByPk(productId);
    if (!product) {
      sendError(res, 404, "Product not found");
      return;
    }
    const available = Number(product.quantity ?? 0);
    const cart = await getOrCreateCart(userId, guestSessionId);
    if (!cart) {
      sendError(res, 400, "Could not get or create cart");
      return;
    }
    const existingItem = await CartItem.findOne({
      where: { cartId: cart.id, productId },
    });
    const alreadyInCart = existingItem ? existingItem.quantity : 0;
    const requestedTotal = alreadyInCart + quantity;
    if (requestedTotal > available) {
      sendError(
        res,
        400,
        `Nur noch ${available} Stück verfügbar (bereits ${alreadyInCart} im Warenkorb)`
      );
      return;
    }
    if (existingItem) {
      await existingItem.update({ quantity: existingItem.quantity + quantity });
    } else {
      await CartItem.create({
        cartId: cart.id,
        productId,
        quantity,
      });
    }
    const updated = await getCartWithItems(cart.id);
    res.status(200).json(updated);
  } catch (error) {
    sendErrorUnknown(res, error);
  }
}

export async function getCart(req: Request, res: Response): Promise<void> {
  try {
    const { userId, guestSessionId } = getCartIdentity(req);
    if (!userId && !guestSessionId) {
      sendError(res, 400, "X-Guest-Session-Id header or login required");
      return;
    }
    const cart = await getOrCreateCart(userId, guestSessionId);
    if (!cart) {
      sendError(res, 400, "Could not get or create cart");
      return;
    }
    const withItems = await getCartWithItems(cart.id);
    res.json(withItems);
  } catch (error) {
    sendErrorUnknown(res, error);
  }
}

export async function updateCartItem(req: Request, res: Response): Promise<void> {
  try {
    const itemId =
      typeof req.params.itemId === "string" ? req.params.itemId : req.params.itemId[0];
    const { quantity } = req.body;
    const { userId, guestSessionId } = getCartIdentity(req);
    if (!userId && !guestSessionId) {
      sendError(res, 400, "X-Guest-Session-Id header or login required");
      return;
    }
    const cart = await getOrCreateCart(userId, guestSessionId);
    if (!cart) {
      sendError(res, 400, "Could not get or create cart");
      return;
    }
    const itemIdNum = parseInt(itemId, 10);
    if (Number.isNaN(itemIdNum)) {
      sendError(res, 400, "Invalid cart item id");
      return;
    }
    const item = await CartItem.findOne({
      where: { id: itemIdNum, cartId: cart.id },
    });
    if (!item) {
      sendError(res, 404, "Cart item not found");
      return;
    }
    if (quantity === 0) {
      await item.destroy();
    } else {
      const product = await Product.findByPk(item.productId);
      const available = Number(product?.quantity ?? 0);
      if (quantity > available) {
        sendError(res, 400, `Nur noch ${available} Stück verfügbar`);
        return;
      }
      await item.update({ quantity });
    }
    const withItems = await getCartWithItems(cart.id);
    res.json(withItems);
  } catch (error) {
    sendErrorUnknown(res, error);
  }
}

export async function removeCartItem(req: Request, res: Response): Promise<void> {
  try {
    const itemId =
      typeof req.params.itemId === "string" ? req.params.itemId : req.params.itemId[0];
    const itemIdNum = parseInt(itemId, 10);
    if (Number.isNaN(itemIdNum)) {
      sendError(res, 400, "Invalid cart item id");
      return;
    }
    const { userId, guestSessionId } = getCartIdentity(req);
    if (!userId && !guestSessionId) {
      sendError(res, 400, "X-Guest-Session-Id header or login required");
      return;
    }
    const cart = await getOrCreateCart(userId, guestSessionId);
    if (!cart) {
      sendError(res, 400, "Could not get or create cart");
      return;
    }
    const item = await CartItem.findOne({
      where: { id: itemIdNum, cartId: cart.id },
    });
    if (!item) {
      sendError(res, 404, "Cart item not found");
      return;
    }
    await item.destroy();
    const withItems = await getCartWithItems(cart.id);
    res.json(withItems);
  } catch (error) {
    sendErrorUnknown(res, error);
  }
}

export async function createCheckoutSession(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { successUrl, cancelUrl } = req.body;
    if (!successUrl || !cancelUrl) {
      sendError(res, 400, "successUrl and cancelUrl are required");
      return;
    }
    if (!stripe) {
      sendError(res, 503, "Stripe not configured (STRIPE_SECRET_KEY)");
      return;
    }
    const { userId, guestSessionId } = getCartIdentity(req);
    if (!userId && !guestSessionId) {
      sendError(res, 400, "X-Guest-Session-Id header or login required");
      return;
    }
    const cart = await getOrCreateCart(userId, guestSessionId);
    if (!cart) {
      sendError(res, 400, "Could not get or create cart");
      return;
    }
    const cartWithItems = await getCartWithItems(cart.id);
    const items = (cartWithItems as Cart & { cartItems?: (CartItem & { product?: Product })[] })?.cartItems;
    if (!items?.length) {
      sendError(res, 400, "Warenkorb ist leer");
      return;
    }
    for (const row of items) {
      const product = row.product;
      if (!product) {
        sendError(res, 400, "Produkt im Warenkorb nicht mehr verfügbar");
        return;
      }
      const available = Number(product.quantity ?? 0);
      if (row.quantity > available) {
        sendError(
          res,
          400,
          `"${product.name}": nur noch ${available} Stück verfügbar`
        );
        return;
      }
    }
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = items.map((row) => {
      const product = row.product!;
      const priceCents = Math.max(1, Math.round(Number(product.price) * 100));
      const imageUrl = product.imageUrl?.trim();
      const hasAbsoluteImage =
        imageUrl && (imageUrl.startsWith("http://") || imageUrl.startsWith("https://"));
      return {
        price_data: {
          currency: "eur",
          unit_amount: priceCents,
          product_data: {
            name: product.name,
            ...(hasAbsoluteImage && { images: [imageUrl!] }),
          },
        },
        quantity: row.quantity,
      };
    });
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      success_url: successUrl,
      cancel_url: cancelUrl,
      shipping_address_collection: {
        allowed_countries: ["AT", "DE", "CH"],
      },
      metadata: {
        cartId: String(cart.id),
        userId: String(userId ?? ""),
      },
    });
    res.json({ url: session.url });
  } catch (error: unknown) {
    console.error("Checkout session error:", error);
    const stripeError = error as { type?: string; message?: string; code?: string };
    if (stripeError?.message) {
      res.status(400).json({ error: stripeError.message });
      return;
    }
    sendErrorUnknown(res, error);
  }
}
