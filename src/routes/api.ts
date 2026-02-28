import Router from "express";
import { requireAdmin, optionalUser, requireUser } from "../middleware/auth.js";
import * as productsController from "../controllers/productsController.js";
import * as ordersController from "../controllers/ordersController.js";
import * as cartController from "../controllers/cartController.js";
import * as authController from "../controllers/authController.js";
import * as meController from "../controllers/meController.js";
import {
  uploadMiddleware,
  handleUpload,
} from "../controllers/uploadController.js";
import {
  createProductValidation,
  updateProductValidation,
  productIdParamValidation,
  handleValidationErrors,
} from "../validators/productValidator.js";
import {
  checkoutValidation,
  handleCheckoutValidationErrors,
} from "../validators/checkoutValidator.js";
import {
  orderIdParamValidation,
  updateOrderValidation,
  handleOrderValidationErrors,
} from "../validators/orderValidator.js";
import {
  addToCartValidation,
  updateCartItemValidation,
  cartItemIdParamValidation,
  handleCartValidationErrors,
} from "../validators/cartValidator.js";
import {
  registerValidation,
  loginValidation,
  handleAuthValidationErrors,
} from "../validators/authValidator.js";

const router = Router();

// Health
router.get("/status", (_req, res) => {
  res.json({ status: "ok" });
});

// Auth (Shop-User)
router.post(
  "/auth/register",
  registerValidation,
  handleAuthValidationErrors,
  authController.register
);
router.post(
  "/auth/login",
  loginValidation,
  handleAuthValidationErrors,
  authController.login
);
router.post("/auth/logout", authController.logout);

// Me (eingeloggter User) – requireUser
router.get("/me", requireUser, meController.getProfile);
router.get("/me/orders", requireUser, meController.listMyOrders);
router.get("/me/orders/active", requireUser, meController.listMyOrdersActive);
router.get(
  "/me/orders/:id",
  requireUser,
  orderIdParamValidation,
  handleOrderValidationErrors,
  meController.getMyOrderById
);

// Products (public)
router.get("/products", productsController.listProducts);
router.get(
  "/products/:id",
  productIdParamValidation,
  handleValidationErrors,
  productsController.getProductById
);

// Products (admin)
router.post(
  "/products",
  requireAdmin,
  createProductValidation,
  handleValidationErrors,
  productsController.createProduct
);
router.patch(
  "/products/:id",
  requireAdmin,
  updateProductValidation,
  handleValidationErrors,
  productsController.updateProduct
);
router.delete(
  "/products/:id",
  requireAdmin,
  productIdParamValidation,
  handleValidationErrors,
  productsController.deleteProduct
);

// Upload (admin) – Bild für Produkte
router.post(
  "/upload",
  requireAdmin,
  uploadMiddleware,
  handleUpload
);

// Orders (admin)
router.get("/orders", requireAdmin, ordersController.listOrders);
router.get(
  "/orders/:id",
  requireAdmin,
  orderIdParamValidation,
  handleOrderValidationErrors,
  ordersController.getOrderById
);
router.patch(
  "/orders/:id",
  requireAdmin,
  updateOrderValidation,
  handleOrderValidationErrors,
  ordersController.updateOrder
);

// Cart (optionalUser: wenn eingeloggt → userId, sonst guestSessionId)
router.post(
  "/cart",
  optionalUser,
  addToCartValidation,
  handleCartValidationErrors,
  cartController.addToCart
);
router.get("/cart", optionalUser, cartController.getCart);
router.patch(
  "/cart/items/:itemId",
  optionalUser,
  updateCartItemValidation,
  handleCartValidationErrors,
  cartController.updateCartItem
);
router.delete(
  "/cart/items/:itemId",
  optionalUser,
  cartItemIdParamValidation,
  handleCartValidationErrors,
  cartController.removeCartItem
);
router.post(
  "/cart/checkout",
  optionalUser,
  checkoutValidation,
  handleCheckoutValidationErrors,
  cartController.createCheckoutSession
);

// 404 für unbekannte API-Routen
router.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

export default router;
