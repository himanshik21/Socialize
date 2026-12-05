import { PUBLIC_USER_FIELDS } from "../constants.js";
import { Notification } from "../models/notification.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getPagination, toPage } from "../utils/helpers.js";

const ok = (res, message, data) => res.status(200).json(new ApiResponse(200, message, data));

export const listNotifications = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 20, maxLimit: 50 });
  const rows = await Notification.find({ receiverUser: req.user.id })
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit + 1)
    .populate("senderUser", PUBLIC_USER_FIELDS)
    .lean();
  const slice = toPage(rows, page, limit);
  slice.items = slice.items.map((n) => ({
    _id: n._id,
    type: n.type,
    message: n.message,
    navigateLink: n.navigateLink,
    isRead: n.isRead,
    createdAt: n.createdAt,
    sender: n.senderUser || null,
  }));
  ok(res, "Notifications fetched", slice);
});

export const unreadCount = asyncHandler(async (req, res) => {
  const count = await Notification.countDocuments({ receiverUser: req.user.id, isRead: false });
  ok(res, "Unread count fetched", { count });
});

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ receiverUser: req.user.id, isRead: false }, { $set: { isRead: true } });
  ok(res, "All notifications marked as read", null);
});

export const markRead = asyncHandler(async (req, res) => {
  const n = await Notification.findOneAndUpdate(
    { _id: req.params.id, receiverUser: req.user.id },
    { $set: { isRead: true } }
  );
  if (!n) throw new ApiError(404, "Notification not found");
  ok(res, "Notification marked as read", null);
});

export const removeNotification = asyncHandler(async (req, res) => {
  const n = await Notification.findOneAndDelete({ _id: req.params.id, receiverUser: req.user.id });
  if (!n) throw new ApiError(404, "Notification not found");
  ok(res, "Notification deleted", null);
});
