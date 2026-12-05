import mongoose, { Schema } from "mongoose";
import { NOTIFICATION_TYPES } from "../constants.js";

const NotificationSchema = new Schema(
  {
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    senderUser: { type: Schema.Types.ObjectId, ref: "User", required: true },
    receiverUser: { type: Schema.Types.ObjectId, ref: "User", required: true },
    post: { type: Schema.Types.ObjectId, ref: "Post" },
    message: { type: String, required: true },
    navigateLink: { type: String, required: true, default: "/" },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

NotificationSchema.index({ receiverUser: 1, createdAt: -1 });

export const Notification = mongoose.model("Notification", NotificationSchema);
