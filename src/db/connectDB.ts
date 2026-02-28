import sequelize from "./sequelize.js";
import "../models/User.js";
import "../models/Product.js";
import "../models/Order.js";
import "../models/OrderItem.js";
import "../models/Cart.js";
import "../models/CartItem.js";
import { setupAssociations } from "../models/associations.js";

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log("Database connected!");
    setupAssociations();
    await sequelize.sync({ alter: true });
  } catch (error) {
    console.error("Unable to connect to the database:", error);
    throw error;
  }
};

export default connectDB;
