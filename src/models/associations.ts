import { User } from "./User.js";
import { Order } from "./Order.js";
import { OrderItem } from "./OrderItem.js";
import { Product } from "./Product.js";
import { Cart } from "./Cart.js";
import { CartItem } from "./CartItem.js";

export function setupAssociations(): void {
  User.hasMany(Order, { foreignKey: "userId" });
  Order.belongsTo(User, { foreignKey: "userId", as: "user" });

  Order.hasMany(OrderItem, { foreignKey: "orderId", as: "orderItems" });
  OrderItem.belongsTo(Order, { foreignKey: "orderId" });
  Product.hasMany(OrderItem, { foreignKey: "productId" });
  OrderItem.belongsTo(Product, { foreignKey: "productId" });

  User.hasOne(Cart, { foreignKey: "userId" });
  Cart.belongsTo(User, { foreignKey: "userId" });
  Cart.hasMany(CartItem, { foreignKey: "cartId", as: "cartItems" });
  CartItem.belongsTo(Cart, { foreignKey: "cartId" });
  Product.hasMany(CartItem, { foreignKey: "productId" });
  CartItem.belongsTo(Product, { foreignKey: "productId", as: "product" });
}
