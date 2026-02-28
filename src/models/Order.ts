import { DataTypes, Model } from "sequelize";
import type { Optional } from "sequelize";
import sequelize from "../db/sequelize.js";

export interface OrderAttributes {
  id: number;
  userId: number | null;
  status: string;
  totalCents: number;
  stripeSessionId: string | null;
  email: string | null;
  shippingFirstName: string | null;
  shippingLastName: string | null;
  shippingStreet: string | null;
  shippingPostalCode: string | null;
  shippingCity: string | null;
  shippingCountry: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type OrderCreationAttributes = Optional<
  OrderAttributes,
  "id" | "createdAt" | "updatedAt"
>;

export class Order
  extends Model<OrderAttributes, OrderCreationAttributes>
  implements OrderAttributes
{
  declare id: number;
  declare userId: number | null;
  declare status: string;
  declare totalCents: number;
  declare stripeSessionId: string | null;
  declare email: string | null;
  declare shippingFirstName: string | null;
  declare shippingLastName: string | null;
  declare shippingStreet: string | null;
  declare shippingPostalCode: string | null;
  declare shippingCity: string | null;
  declare shippingCountry: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Order.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "pending",
    },
    totalCents: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    stripeSessionId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "users", key: "id" },
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    shippingFirstName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    shippingLastName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    shippingStreet: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    shippingPostalCode: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    shippingCity: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    shippingCountry: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: "orders",
    underscored: true,
    timestamps: true,
  }
);

export default Order;
