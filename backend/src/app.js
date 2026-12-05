import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middleware/error.js";
import { apiLimiter } from "./middleware/rateLimit.js";
import routes from "./routes/index.js";

const app = express();

if (env.isProd) app.set("trust proxy", 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin: env.CORS_ORIGINS.length && !env.CORS_ORIGINS.includes("*") ? env.CORS_ORIGINS : true,
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization", "auth-token"],
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.get("/", (req, res) => res.send("Socialize API is running"));
app.get("/health", (req, res) => res.json({ status: "ok", uptime: process.uptime() }));

app.use("/api", apiLimiter, routes);

app.use(notFound);
app.use(errorHandler);

export { app };
