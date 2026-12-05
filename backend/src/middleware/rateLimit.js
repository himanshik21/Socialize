import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

const handler = (message) => (req, res) =>
  res.status(429).json({ success: false, statusCode: 429, message });

const windowMs = 15 * 60 * 1000;

export const apiLimiter = rateLimit({
  windowMs,
  limit: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  handler: handler("Too many requests, please slow down and try again shortly"),
});

export const authLimiter = rateLimit({
  windowMs,
  limit: env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  handler: handler("Too many attempts, please try again in a few minutes"),
});
