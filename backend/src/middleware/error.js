import mongoose from "mongoose";
import multer from "multer";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

export const notFound = (req, res, next) =>
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  let statusCode = 500;
  let message = "Something went wrong. Please try again.";
  let errors;

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    if (err.errors?.length) errors = err.errors;
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    errors = {};
    for (const [field, detail] of Object.entries(err.errors)) errors[field] = detail.message;
    message = Object.values(errors)[0] || "Validation failed";
  } else if (err?.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || "value";
    message = `${field} already taken`;
    errors = [{ field, message }];
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid ${err.path || "id"}`;
  } else if (err?.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Your session has expired. Please log in again";
  } else if (err?.name === "JsonWebTokenError" || err?.name === "NotBeforeError") {
    statusCode = 401;
    message = "Invalid session. Please log in again";
  } else if (err instanceof multer.MulterError) {
    statusCode = 400;
    message = err.code === "LIMIT_FILE_SIZE" ? "Image is too large (max 5MB)" : err.message;
  } else if (err?.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Malformed JSON body";
  } else if (err?.type === "entity.too.large") {
    statusCode = 413;
    message = "Request body is too large";
  } else if (err?.http_code && err?.message) {
    // Cloudinary upload failures
    statusCode = err.http_code >= 500 ? 502 : 400;
    message = `Image upload failed: ${err.message}`;
  }

  if (statusCode >= 500) console.error(`[${req.method} ${req.originalUrl}]`, err);

  const body = { success: false, statusCode, message };
  if (errors) body.errors = errors;
  if (statusCode >= 500 && !env.isProd) body.stack = err.stack;
  res.status(statusCode).json(body);
};
