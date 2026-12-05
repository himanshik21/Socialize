import mongoose, { Schema } from "mongoose";

/** Editable site content (Terms, Privacy…). Stored in the database, served at GET /api/pages/:slug. */
const PageSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    body: [{ type: String, required: true }], // paragraphs
  },
  { timestamps: true }
);

export const Page = mongoose.model("Page", PageSchema);
