import mongoose, { Schema } from "mongoose";

const SavedItemSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    post: { type: Schema.Types.ObjectId, ref: "Post", required: true },
  },
  { timestamps: true }
);

SavedItemSchema.index({ user: 1, post: 1 }, { unique: true });

export const SavedItem = mongoose.model("SavedItem", SavedItemSchema);
