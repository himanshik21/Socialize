import mongoose, { Schema } from "mongoose";
import { LIMITS, VIBES } from "../constants.js";

const PollOptionSchema = new Schema({
  text: { type: String, required: true, trim: true, maxlength: LIMITS.pollOption },
  votes: [{ type: Schema.Types.ObjectId, ref: "User" }],
});

const PostSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    content: {
      type: String,
      trim: true,
      maxlength: [LIMITS.post, `Post cannot exceed ${LIMITS.post} characters`],
      required: [
        function () {
          return !this.image;
        },
        "Write something or add an image",
      ],
      default: "",
    },
    image: { type: String },
    feeling: { type: String, trim: true, maxlength: [LIMITS.feeling, `Feeling cannot exceed ${LIMITS.feeling} characters`] },
    vibe: { type: String, enum: VIBES, default: "none" },
    poll: {
      options: [PollOptionSchema],
      endDate: Date,
      active: { type: Boolean, default: true },
    },
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

PostSchema.index({ createdAt: -1 });

export const Post = mongoose.model("Post", PostSchema);
