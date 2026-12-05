import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { env } from "../config/env.js";

export const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const toObjectId = (id) => new mongoose.Types.ObjectId(String(id));

export const signToken = (id) => jwt.sign({ id: String(id) }, env.JWT_SECRET, { expiresIn: "30d" });

export const getPagination = (query, { defaultLimit = 10, maxLimit = 30 } = {}) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || defaultLimit, 1), maxLimit);
  return { page, limit, skip: (page - 1) * limit };
};

// Rows must have been fetched with `limit + 1` to detect another page.
export const toPage = (rows, page, limit) => ({
  items: rows.slice(0, limit),
  page,
  hasMore: rows.length > limit,
});

export const pick = (source, keys) =>
  keys.reduce((out, key) => {
    if (source[key] !== undefined) out[key] = source[key];
    return out;
  }, {});

export const sameId = (a, b) => String(a) === String(b);

export const pickDefault = (list, seed) => {
  const text = String(seed || Math.random());
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  return list[hash % list.length];
};
