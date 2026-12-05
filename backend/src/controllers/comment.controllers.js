import { PUBLIC_USER_FIELDS } from "../constants.js";
import { Comment } from "../models/comment.model.js";
import { Post } from "../models/post.model.js";
import { User } from "../models/user.model.js";
import { notify, truncate } from "../services/notification.service.js";
import { serializeComment } from "../services/post.serializer.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getPagination, sameId, toPage } from "../utils/helpers.js";

const ok = (res, message, data, status = 200) =>
  res.status(status).json(new ApiResponse(status, message, data));

const loadComment = async (id) => {
  const comment = await Comment.findById(id).populate("user", PUBLIC_USER_FIELDS).lean();
  if (!comment) throw new ApiError(404, "Comment not found");
  return comment;
};

export const listComments = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 20, maxLimit: 50 });
  const rows = await Comment.find({ post: req.query.post })
    .sort({ createdAt: 1, _id: 1 })
    .skip(skip)
    .limit(limit + 1)
    .populate("user", PUBLIC_USER_FIELDS)
    .lean();
  const slice = toPage(rows, page, limit);
  slice.items = slice.items.filter((c) => c.user).map((c) => serializeComment(c, req.user?.id));
  ok(res, "Comments fetched", slice);
});

export const createComment = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const post = await Post.findById(req.body.post).select("user");
  if (!post) throw new ApiError(404, "Post not found");

  const comment = await Comment.create({ post: post._id, user: userId, content: req.body.content });
  const me = await User.findById(userId).select("fullName");
  notify({
    type: "comment",
    sender: userId,
    receiver: post.user,
    message: `${me?.fullName || "Someone"} commented: "${truncate(comment.content, 40)}"`,
    link: `/post/${post._id}`,
    post: post._id,
  });
  ok(res, "Comment posted", serializeComment(await loadComment(comment._id), userId), 201);
});

export const editComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findOne({ _id: req.params.id, user: req.user.id });
  if (!comment) throw new ApiError(404, "Comment not found or you can't edit it");
  comment.content = req.body.content;
  await comment.save();
  ok(res, "Comment updated", serializeComment(await loadComment(comment._id), req.user.id));
});

export const deleteComment = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw new ApiError(404, "Comment not found");
  if (!sameId(comment.user, userId)) {
    const post = await Post.findById(comment.post).select("user").lean();
    if (!post || !sameId(post.user, userId)) throw new ApiError(403, "You can't delete this comment");
  }
  await comment.deleteOne();
  ok(res, "Comment deleted", null);
});

export const toggleLikeComment = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const comment = await Comment.findById(req.params.id).select("user post likes");
  if (!comment) throw new ApiError(404, "Comment not found");
  const liked = comment.likes.some((l) => sameId(l, userId));

  await Comment.updateOne(
    { _id: comment._id },
    liked ? { $pull: { likes: userId } } : { $addToSet: { likes: userId } }
  );
  if (!liked) {
    const me = await User.findById(userId).select("fullName");
    notify({
      type: "comment_like",
      sender: userId,
      receiver: comment.user,
      message: `${me?.fullName || "Someone"} liked your comment`,
      link: `/post/${comment.post}`,
      post: comment.post,
    });
  }
  ok(res, liked ? "Like removed" : "Comment liked", serializeComment(await loadComment(comment._id), userId));
});
