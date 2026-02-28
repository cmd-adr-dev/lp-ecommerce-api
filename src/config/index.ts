import dotenv from "dotenv";
dotenv.config();

/* 

    ADMIN Config

*/



/* 

    DB Config

*/

export const DB_USER = process.env.DB_USER || "mysql";
export const DB_PASSWORD = process.env.DB_PASSWORD || "mysql";
export const DB_HOST = process.env.DB_HOST || "mysql";
export const DB_NAME = process.env.DB_NAME || "mysql";
export const DB_PORT = process.env.DB_PORT || 5432;

/* 

    SERVER Config

*/
export const PORT = process.env.PORT || 3000;
export const HOST = process.env.HOST;
export const NODE_ENV = process.env.NODE_ENV;
export const ADMIN_SECRET = process.env.ADMIN_SECRET;

/** CORS: erlaubte Frontend-Origins (kommasepariert). Mit credentials muss ein konkreter Origin angegeben werden. */
export const CORS_ORIGIN =
  process.env.CORS_ORIGIN || "http://localhost:3001";


/* 

    RESEND Config
*/
export const RESEND_API_KEY = process.env.RESEND_API_KEY;
export const RESEND_FROM =
  process.env.RESEND_FROM || "Lost Place Recordings <onboarding@resend.dev>";

/* 

    Stripe Config (Secret Key nur server-seitig!)
*/
export const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;

/* JWT für Shop-User (Login) */
export const JWT_SECRET = process.env.JWT_SECRET || "change-me-in-production";
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
