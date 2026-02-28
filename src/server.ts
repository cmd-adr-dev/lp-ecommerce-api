import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import apiRoutes from "./routes/api.js";
import webRoutes from "./routes/web.js";
import { handleStripeWebhook } from "./controllers/webhookController.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { CORS_ORIGIN, HOST, NODE_ENV, PORT } from "./config/index.js";
import connectDB from "./db/connectDB.js";
import { paths } from "./utils/paths.js";

const app = express();

async function start() {
  await connectDB();

  const allowedOrigins = CORS_ORIGIN.split(",").map((o) => o.trim()).filter(Boolean);
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin || allowedOrigins.length === 0) return cb(null, true);
        if (allowedOrigins.includes(origin)) return cb(null, true);
        cb(null, false);
      },
      credentials: true,
    })
  );

  // Webhook vor express.json() – Stripe braucht den Raw-Body für die Signatur
  app.post(
    "/api/webhooks/stripe",
    express.raw({ type: "application/json" }),
    handleStripeWebhook
  );

  app.use(cookieParser());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(express.static(paths.public));

  app.use("/api", apiRoutes);
  app.use("/", webRoutes);

  app.use(errorHandler);

  app.listen(PORT, () => {
    console.log(`Server is running on ${HOST}:${PORT}`);
    console.log(`Node environment: ${NODE_ENV}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
