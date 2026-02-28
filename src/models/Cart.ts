import { DataTypes, Model } from "sequelize";
import type { Optional } from "sequelize";
import sequelize from "../db/sequelize.js";

export interface CartAttributes {
  id: number;
  userId: number | null;
  guestSessionId: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CartCreationAttributes = Optional<
  CartAttributes,
  "id" | "userId" | "guestSessionId" | "createdAt" | "updatedAt"
>;

export class Cart
  extends Model<CartAttributes, CartCreationAttributes>
  implements CartAttributes
{
  declare id: number;
  declare userId: number | null;
  declare guestSessionId: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Cart.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "users", key: "id" },
    },
    guestSessionId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: "carts",
    underscored: true,
    timestamps: true,
  }
);

export default Cart;
