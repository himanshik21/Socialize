import mongoose, { Schema } from "mongoose";
import { LIMITS } from "../constants.js";

const CommentSchema = new Schema(
  {
    post: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: {
      type: String,
      required: [true, "Comment cannot be empty"],
      trim: true,
      maxlength: [LIMITS.comment, `Comment cannot exceed ${LIMITS.comment} characters`],
    },
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

CommentSchema.index({ post: 1, createdAt: 1 });

export const Comment = mongoose.model("Comment", CommentSchema);
