import { PUBLIC_USER_FIELDS } from "../constants.js";
import { Story } from "../models/story.model.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sameId } from "../utils/helpers.js";

const ok = (res, message, data, status = 200) =>
  res.status(status).json(new ApiResponse(status, message, data));

const storyView = (s) => ({
  _id: s._id,
  image: s.image || null,
  content: s.content || "",
  vibe: s.vibe || "none",
  createdAt: s.createdAt,
  expiresAt: s.expiresAt,
});

export const getStories = asyncHandler(async (req, res) => {
  const me = req.user.id;
  const [meDoc, stories] = await Promise.all([
    User.findById(me).select("friends").lean(),
    Story.find({ expiresAt: { $gt: new Date() } })
      .sort({ createdAt: 1 })
      .populate("user", PUBLIC_USER_FIELDS)
      .lean(),
  ]);
  const friendIds = (meDoc?.friends || []).map(String);

  const groups = new Map();
  for (const story of stories) {
    if (!story.user) continue;
    const key = String(story.user._id);
    if (!groups.has(key)) groups.set(key, { user: story.user, stories: [], latest: 0 });
    const group = groups.get(key);
    group.stories.push(storyView(story));
    group.latest = Math.max(group.latest, new Date(story.createdAt).getTime());
  }

  const rank = (g) => (sameId(g.user._id, me) ? 0 : friendIds.includes(String(g.user._id)) ? 1 : 2);
  const result = [...groups.values()]
    .sort((a, b) => rank(a) - rank(b) || b.latest - a.latest)
    .map(({ user, stories: items }) => ({ user, stories: items }));
  ok(res, "Stories fetched", result);
});

export const createStory = asyncHandler(async (req, res) => {
  const image = req.file?.path || req.file?.secure_url;
  const { content, vibe } = req.body;
  if (!image && !content?.trim()) throw new ApiError(400, "Add an image or some text to your story");
  const data = { user: req.user.id, image: image || undefined, content: content || undefined };
  if (vibe) data.vibe = vibe;
  const story = await Story.create(data);
  ok(res, "Story posted", storyView(story), 201);
});

export const deleteStory = asyncHandler(async (req, res) => {
  const story = await Story.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!story) throw new ApiError(404, "Story not found or you can't delete it");
  ok(res, "Story deleted", null);
});
