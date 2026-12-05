import { Notification } from "../models/notification.model.js";
import { sameId } from "../utils/helpers.js";

// Fire-and-forget: never throws, never blocks the request, skips self-notifications.
export const notify = ({ type, sender, receiver, message, link = "/", post }) => {
  if (!receiver || sameId(sender, receiver)) return;
  Notification.create({
    type,
    senderUser: sender,
    receiverUser: receiver,
    message,
    navigateLink: link,
    post,
  }).catch((error) => console.error("[notify] failed:", error.message));
};

export const truncate = (text, max = 40) =>
  text.length > max ? `${text.slice(0, max).trimEnd()}...` : text;
