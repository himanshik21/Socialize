import { Comment } from "../models/comment.model.js";
import { SavedItem } from "../models/saves.model.js";
import { sameId } from "../utils/helpers.js";

const userView = (u) =>
  u && u._id
    ? { _id: u._id, username: u.username, fullName: u.fullName, profilePicture: u.profilePicture }
    : null;

const pollView = (poll, viewerId) => {
  if (!poll?.options?.length) return null;
  const totalVotes = poll.options.reduce((sum, o) => sum + o.votes.length, 0);
  const mine = viewerId ? poll.options.find((o) => o.votes.some((v) => sameId(v, viewerId))) : null;
  const active = poll.active !== false && (!poll.endDate || new Date(poll.endDate) > new Date());
  return {
    options: poll.options.map((o) => ({ _id: o._id, text: o.text, votesCount: o.votes.length })),
    totalVotes,
    endDate: poll.endDate || null,
    active,
    myVote: mine ? mine._id : null,
  };
};

// posts: lean docs with `user` populated. One batched query each for comment counts and saves.
export const serializePosts = async (posts, viewerId) => {
  if (!posts.length) return [];
  const ids = posts.map((p) => p._id);
  const [counts, saved] = await Promise.all([
    Comment.aggregate([{ $match: { post: { $in: ids } } }, { $group: { _id: "$post", n: { $sum: 1 } } }]),
    viewerId ? SavedItem.find({ user: viewerId, post: { $in: ids } }).select("post").lean() : [],
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.n]));
  const savedSet = new Set(saved.map((s) => String(s.post)));

  return posts.map((p) => ({
    _id: p._id,
    user: userView(p.user),
    content: p.content || "",
    image: p.image || null,
    feeling: p.feeling || null,
    vibe: p.vibe || "none",
    poll: pollView(p.poll, viewerId),
    likesCount: p.likes?.length || 0,
    liked: viewerId ? (p.likes || []).some((l) => sameId(l, viewerId)) : false,
    commentsCount: countMap.get(String(p._id)) || 0,
    saved: savedSet.has(String(p._id)),
    createdAt: p.createdAt,
  }));
};

export const serializePost = async (post, viewerId) => (await serializePosts([post], viewerId))[0];

export const serializeComment = (c, viewerId) => ({
  _id: c._id,
  post: c.post,
  user: userView(c.user),
  content: c.content,
  likesCount: c.likes?.length || 0,
  liked: viewerId ? (c.likes || []).some((l) => sameId(l, viewerId)) : false,
  createdAt: c.createdAt,
});
