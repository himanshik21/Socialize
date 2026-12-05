import { env } from "../config/env.js";
import { LIMITS } from "../constants.js";
import { Comment } from "../models/comment.model.js";
import { Page } from "../models/page.model.js";
import { Post } from "../models/post.model.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const ok = (res, message, data) => res.status(200).json(new ApiResponse(200, message, data));

/** Branding + limits, so the UI never hardcodes them. */
export const getConfig = asyncHandler(async (req, res) => {
  ok(res, "Config", {
    app: { name: env.APP_NAME, tagline: env.APP_TAGLINE, author: env.APP_AUTHOR },
    limits: LIMITS,
  });
});

export const getPage = asyncHandler(async (req, res) => {
  const page = await Page.findOne({ slug: String(req.params.slug).toLowerCase() }).select("slug title body updatedAt").lean();
  if (!page) throw new ApiError(404, "Page not found");
  ok(res, "Page fetched", page);
});

/** Public, real numbers + newest photo post for the login screen. */
export const getHighlights = asyncHandler(async (req, res) => {
  const [members, posts, recentUsers, photo] = await Promise.all([
    User.countDocuments(),
    Post.countDocuments(),
    User.find().sort({ createdAt: -1 }).limit(3).select("fullName profilePicture").lean(),
    Post.findOne({ image: { $exists: true, $ne: null } })
      .sort({ createdAt: -1 })
      .populate("user", "fullName username profilePicture")
      .lean(),
  ]);
  let latest = null;
  if (photo) {
    latest = {
      image: photo.image,
      author: photo.user && { fullName: photo.user.fullName, profilePicture: photo.user.profilePicture },
      likesCount: photo.likes?.length || 0,
      commentsCount: await Comment.countDocuments({ post: photo._id }),
    };
  }
  ok(res, "Highlights", { members, posts, people: recentUsers, latest });
});
