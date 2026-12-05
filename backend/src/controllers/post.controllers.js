import { LIMITS, PUBLIC_USER_FIELDS } from "../constants.js";
import { Comment } from "../models/comment.model.js";
import { Notification } from "../models/notification.model.js";
import { Post } from "../models/post.model.js";
import { SavedItem } from "../models/saves.model.js";
import { User } from "../models/user.model.js";
import { notify } from "../services/notification.service.js";
import { serializePost, serializePosts } from "../services/post.serializer.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { escapeRegex, getPagination, sameId, toObjectId, toPage } from "../utils/helpers.js";

const ok = (res, message, data, status = 200) =>
  res.status(status).json(new ApiResponse(status, message, data));

const populateUser = (query) => query.populate("user", PUBLIC_USER_FIELDS);

const loadPost = async (id) => {
  const post = await populateUser(Post.findById(id)).lean();
  if (!post) throw new ApiError(404, "Post not found");
  return post;
};

const imageUrl = (file) => file?.path || file?.secure_url || null;

const parsePoll = (raw) => {
  if (raw === undefined || raw === null || raw === "") return null;
  let poll = raw;
  if (typeof raw === "string") {
    try {
      poll = JSON.parse(raw);
    } catch {
      throw new ApiError(400, "Poll data is invalid");
    }
  }
  const options = (Array.isArray(poll?.options) ? poll.options : [])
    .map((o) => String(o ?? "").trim())
    .filter(Boolean);
  const { min, max } = LIMITS.pollOptions;
  if (options.length < min || options.length > max) throw new ApiError(400, `A poll needs ${min} to ${max} options`);
  if (options.some((o) => o.length > LIMITS.pollOption)) throw new ApiError(400, `Poll options can be at most ${LIMITS.pollOption} characters`);
  const duration = Math.min(Math.max(Number(poll.duration) || 24, 1), Math.max(...LIMITS.pollDurations.map((d) => d.hours)));
  return {
    options: options.map((text) => ({ text, votes: [] })),
    endDate: new Date(Date.now() + duration * 60 * 60 * 1000),
    active: true,
  };
};

export const createPost = asyncHandler(async (req, res) => {
  const { content = "", feeling, vibe } = req.body;
  const image = imageUrl(req.file);
  if (!content.trim() && !image) throw new ApiError(400, "Write something or add an image");

  const data = { user: req.user.id, content, image: image || undefined };
  if (feeling) data.feeling = feeling;
  if (vibe) data.vibe = vibe;
  const poll = parsePoll(req.body.poll);
  if (poll) data.poll = poll;

  const post = await Post.create(data);
  ok(res, "Post created", await serializePost(await loadPost(post._id), req.user.id), 201);
});

const buildFilter = async (req) => {
  const { user, tag, q, scope } = req.query;
  const filter = {};
  const and = [];
  if (user) filter.user = toObjectId(user);
  if (tag) and.push({ content: new RegExp(`(^|[^\\w])#${escapeRegex(tag)}(?![\\w])`, "i") });
  if (q) and.push({ content: new RegExp(escapeRegex(q), "i") });
  if (scope === "friends") {
    if (!req.user) throw new ApiError(401, "Please log in to see your friends' posts");
    const me = await User.findById(req.user.id).select("friends").lean();
    filter.user = { $in: [toObjectId(req.user.id), ...(me?.friends || [])] };
    if (user) filter.user = toObjectId(user); // explicit author wins
  }
  if (and.length) filter.$and = and;
  return filter;
};

export const getPosts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = await buildFilter(req);

  let rows;
  if (req.query.sort === "top") {
    rows = await Post.aggregate([
      { $match: filter },
      { $addFields: { likesCount: { $size: { $ifNull: ["$likes", []] } } } },
      { $sort: { likesCount: -1, createdAt: -1, _id: -1 } },
      { $skip: skip },
      { $limit: limit + 1 },
    ]);
    rows = await Post.populate(rows, { path: "user", select: PUBLIC_USER_FIELDS });
  } else {
    rows = await populateUser(Post.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit + 1)).lean();
  }

  const slice = toPage(rows, page, limit);
  slice.items = await serializePosts(slice.items, req.user?.id);
  ok(res, "Posts fetched", slice);
});

export const getSaved = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const saves = await SavedItem.find({ user: req.user.id })
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit + 1)
    .populate({ path: "post", populate: { path: "user", select: PUBLIC_USER_FIELDS } })
    .lean();
  const slice = toPage(saves, page, limit);
  slice.items = await serializePosts(
    slice.items.map((s) => s.post).filter((p) => p && p.user),
    req.user.id
  );
  ok(res, "Saved posts fetched", slice);
});

export const getTrendingTags = asyncHandler(async (req, res) => {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const posts = await Post.find({ createdAt: { $gte: since }, content: /#/ })
    .select("content")
    .sort({ createdAt: -1 })
    .limit(2000)
    .lean();
  const counts = new Map();
  for (const { content } of posts) {
    const seen = new Set();
    for (const match of content.matchAll(/(?:^|[^\w])#([\p{L}\p{N}_]{1,30})/gu)) {
      seen.add(match[1].toLowerCase());
    }
    seen.forEach((tag) => counts.set(tag, (counts.get(tag) || 0) + 1));
  }
  const tags = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([tag, count]) => ({ tag, count }));
  ok(res, "Trending tags fetched", tags);
});

export const getPost = asyncHandler(async (req, res) => {
  ok(res, "Post fetched", await serializePost(await loadPost(req.params.id), req.user?.id));
});

export const editPost = asyncHandler(async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, user: req.user.id });
  if (!post) throw new ApiError(404, "Post not found or you can't edit it");
  const { content, feeling } = req.body;
  if (content !== undefined) post.content = content;
  if (feeling !== undefined) post.feeling = feeling || undefined;
  if (!post.content?.trim() && !post.image) throw new ApiError(400, "Post can't be empty");
  await post.save();
  ok(res, "Post updated", await serializePost(await loadPost(post._id), req.user.id));
});

export const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!post) throw new ApiError(404, "Post not found or you can't delete it");
  await Promise.all([
    Comment.deleteMany({ post: post._id }),
    SavedItem.deleteMany({ post: post._id }),
    Notification.deleteMany({ post: post._id }),
  ]);
  ok(res, "Post deleted", null);
});

export const toggleLike = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const post = await Post.findById(req.params.id).select("user likes content");
  if (!post) throw new ApiError(404, "Post not found");
  const liked = post.likes.some((l) => sameId(l, userId));

  await Post.updateOne(
    { _id: post._id },
    liked ? { $pull: { likes: userId } } : { $addToSet: { likes: userId } }
  );
  if (!liked) {
    const me = await User.findById(userId).select("fullName");
    notify({
      type: "like",
      sender: userId,
      receiver: post.user,
      message: `${me?.fullName || "Someone"} liked your post`,
      link: `/post/${post._id}`,
      post: post._id,
    });
  }
  ok(res, liked ? "Post unliked" : "Post liked", await serializePost(await loadPost(post._id), userId));
});

export const getLikers = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id)
    .select("likes")
    .populate("likes", PUBLIC_USER_FIELDS)
    .lean();
  if (!post) throw new ApiError(404, "Post not found");
  ok(res, "Likers fetched", post.likes);
});

export const votePoll = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, "Post not found");
  if (!post.poll?.options?.length) throw new ApiError(400, "This post has no poll");
  const expired = post.poll.endDate && new Date(post.poll.endDate) < new Date();
  if (!post.poll.active || expired) throw new ApiError(400, "This poll has ended");

  const option = post.poll.options.id(req.body.optionId);
  if (!option) throw new ApiError(404, "Poll option not found");

  let hadVoted = false;
  for (const opt of post.poll.options) {
    if (opt.votes.some((v) => sameId(v, userId))) {
      hadVoted = true;
      opt.votes.pull(userId);
    }
  }
  option.votes.push(userId);
  await post.save();

  if (!hadVoted) {
    const me = await User.findById(userId).select("fullName");
    notify({
      type: "poll_vote",
      sender: userId,
      receiver: post.user,
      message: `${me?.fullName || "Someone"} voted on your poll`,
      link: `/post/${post._id}`,
      post: post._id,
    });
  }
  ok(res, "Vote recorded", await serializePost(await loadPost(post._id), userId));
});

export const toggleSave = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  if (!(await Post.exists({ _id: req.params.id }))) throw new ApiError(404, "Post not found");
  const removed = await SavedItem.findOneAndDelete({ user: userId, post: req.params.id });
  if (removed) return ok(res, "Removed from saved", { saved: false });
  try {
    await SavedItem.create({ user: userId, post: req.params.id });
  } catch (error) {
    if (error?.code !== 11000) throw error; // concurrent double-tap: already saved
  }
  ok(res, "Saved", { saved: true });
});

