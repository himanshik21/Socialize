import { CARD_USER_FIELDS } from "../constants.js";
import { FriendRequest } from "../models/friendRequests.model.js";
import { User } from "../models/user.model.js";
import { notify } from "../services/notification.service.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sameId } from "../utils/helpers.js";

const ok = (res, message, data, status = 200) =>
  res.status(status).json(new ApiResponse(status, message, data));

const makeFriends = async (a, b) => {
  await Promise.all([
    User.updateOne({ _id: a }, { $addToSet: { friends: b } }),
    User.updateOne({ _id: b }, { $addToSet: { friends: a } }),
  ]);
};

export const sendRequest = asyncHandler(async (req, res) => {
  const senderId = req.user.id;
  const { receiverId } = req.body;
  if (sameId(senderId, receiverId)) throw new ApiError(400, "You can't add yourself");

  const [sender, receiver] = await Promise.all([
    User.findById(senderId).select("username fullName friends"),
    User.findById(receiverId).select("_id"),
  ]);
  if (!sender) throw new ApiError(401, "Account not found. Please log in again");
  if (!receiver) throw new ApiError(404, "User not found");
  if (sender.friends.some((f) => sameId(f, receiverId))) throw new ApiError(400, "You are already friends");

  if (await FriendRequest.exists({ sender: senderId, receiver: receiverId })) {
    throw new ApiError(409, "Friend request already sent");
  }

  // They already asked us -> accept instead of creating a second request.
  const inverse = await FriendRequest.findOneAndDelete({ sender: receiverId, receiver: senderId });
  if (inverse) {
    await makeFriends(senderId, receiverId);
    notify({
      type: "friend_accept",
      sender: senderId,
      receiver: receiverId,
      message: `${sender.fullName} accepted your friend request`,
      link: `/u/${sender.username}`,
    });
    return ok(res, "You are now friends", { autoAccepted: true, sender: senderId, receiver: receiverId }, 201);
  }

  const request = await FriendRequest.create({ sender: senderId, receiver: receiverId });
  notify({
    type: "friend_request",
    sender: senderId,
    receiver: receiverId,
    message: `${sender.fullName} sent you a friend request`,
    link: `/u/${sender.username}`,
  });
  ok(res, "Friend request sent", request, 201);
});

export const getReceived = asyncHandler(async (req, res) => {
  const items = await FriendRequest.find({ receiver: req.user.id })
    .sort({ createdAt: -1 })
    .populate("sender", CARD_USER_FIELDS)
    .select("sender createdAt")
    .lean();
  ok(res, "Requests fetched", items.filter((r) => r.sender));
});

export const getSent = asyncHandler(async (req, res) => {
  const items = await FriendRequest.find({ sender: req.user.id })
    .sort({ createdAt: -1 })
    .populate("receiver", CARD_USER_FIELDS)
    .select("receiver createdAt")
    .lean();
  ok(res, "Requests fetched", items.filter((r) => r.receiver));
});

export const acceptRequest = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const request = await FriendRequest.findOneAndDelete({ _id: req.params.id, receiver: userId });
  if (!request) throw new ApiError(404, "Friend request not found");
  await makeFriends(userId, request.sender);
  const me = await User.findById(userId).select("username fullName");
  notify({
    type: "friend_accept",
    sender: userId,
    receiver: request.sender,
    message: `${me?.fullName || "Someone"} accepted your friend request`,
    link: `/u/${me?.username || ""}`,
  });
  ok(res, "Friend request accepted", null);
});

export const removeRequest = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const request = await FriendRequest.findOneAndDelete({
    _id: req.params.id,
    $or: [{ sender: userId }, { receiver: userId }],
  });
  if (!request) throw new ApiError(404, "Friend request not found");
  ok(res, sameId(request.sender, userId) ? "Request cancelled" : "Request declined", null);
});

export const getFriends = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate({ path: "friends", select: CARD_USER_FIELDS }).lean();
  if (!user) throw new ApiError(401, "Account not found. Please log in again");
  ok(res, "Friends fetched", user.friends || []);
});

export const unfriend = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const friendId = req.params.userId;
  await Promise.all([
    User.updateOne({ _id: userId }, { $pull: { friends: friendId } }),
    User.updateOne({ _id: friendId }, { $pull: { friends: userId } }),
  ]);
  ok(res, "Friend removed", null);
});
