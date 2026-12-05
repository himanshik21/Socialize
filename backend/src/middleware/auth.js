import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const readToken = (req) => {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) return header.slice(7).trim();
  return req.header("auth-token") || null; // legacy header
};

export const requireAuth = (req, res, next) => {
  const token = readToken(req);
  if (!token) return next(new ApiError(401, "Please log in to continue"));
  try {
    const { id } = jwt.verify(token, env.JWT_SECRET);
    req.user = { id: String(id) };
    return next();
  } catch (error) {
    return next(error); // JsonWebTokenError / TokenExpiredError handled globally
  }
};

// Attaches req.user when a valid token is sent, never rejects.
export const optionalAuth = (req, res, next) => {
  req.user = null;
  const token = readToken(req);
  if (token) {
    try {
      const { id } = jwt.verify(token, env.JWT_SECRET);
      req.user = { id: String(id) };
    } catch {
      /* ignore invalid token on public routes */
    }
  }
  next();
};
