import mongoose, { Schema } from "mongoose";
import { LIMITS, VIBES } from "../constants.js";

const StorySchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    image: { type: String },
    content: { type: String, trim: true, maxlength: [LIMITS.story, `Story text cannot exceed ${LIMITS.story} characters`] },
    vibe: { type: String, enum: VIBES, default: "none" },
    // TTL index: MongoDB removes the story once this date passes.
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
      index: { expires: 0 },
    },
  },
  { timestamps: true }
);

export const Story = mongoose.model("Story", StorySchema);
