import bcrypt from "bcryptjs";
import validator from "validator";
import { env } from "../config/env.js";
import { DEFAULT_AVATARS, DEFAULT_COVERS, CARD_USER_FIELDS } from "../constants.js";
import { FriendRequest } from "../models/friendRequests.model.js";
import { Post } from "../models/post.model.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { escapeRegex, pickDefault, signToken, sameId, toObjectId } from "../utils/helpers.js";

const selfView = (u) => ({
  _id: u._id,
  username: u.username,
  fullName: u.fullName,
  email: u.email,
  bio: u.bio || "",
  location: u.location || "",
  dob: u.dob || null,
  profilePicture: u.profilePicture,
  coverImage: u.coverImage,
  loggedInVia: u.loggedInVia,
  friendsCount: u.friends?.length || 0,
  createdAt: u.createdAt,
});

const ok = (res, message, data, status = 200) =>
  res.status(status).json(new ApiResponse(status, message, data));

const sanitizeUsername = (raw) => {
  let base = String(raw || "user").toLowerCase().replace(/[^a-z0-9_.]/g, "");
  if (base.length < 3) base = `${base}user`.slice(0, 8);
  return base.slice(0, 14);
};

const uniqueUsername = async (raw) => {
  const base = sanitizeUsername(raw);
  if (!(await User.exists({ username: base }))) return base;
  for (let i = 0; i < 10; i += 1) {
    const candidate = `${base}${Math.floor(100 + Math.random() * 9900)}`;
    if (!(await User.exists({ username: candidate }))) return candidate;
  }
  return `${base}${Date.now().toString().slice(-6)}`;
};

export const register = asyncHandler(async (req, res) => {
  const { username, fullName, email, password } = req.body;
  const [emailTaken, usernameTaken] = await Promise.all([
    User.exists({ email }),
    User.exists({ username }),
  ]);
  if (emailTaken) {
    throw new ApiError(409, "An account with this email already exists", "", [
      { field: "email", message: "Email already registered" },
    ]);
  }
  if (usernameTaken) {
    throw new ApiError(409, "That username is taken", "", [
      { field: "username", message: "Username already taken" },
    ]);
  }
  const user = await User.create({
    username,
    fullName,
    email,
    password: await bcrypt.hash(password, 10),
    loggedInVia: "email",
    profilePicture: pickDefault(DEFAULT_AVATARS, username),
    coverImage: pickDefault(DEFAULT_COVERS, email),
  });
  ok(res, "Account created", { token: signToken(user._id) }, 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");
  if (!user) throw new ApiError(401, "Invalid email or password");
  if (!user.password) {
    throw new ApiError(400, "This account uses Google sign-in. Please continue with Google.");
  }
  if (!(await bcrypt.compare(password, user.password))) {
    throw new ApiError(401, "Invalid email or password");
  }
  ok(res, "Logged in", { token: signToken(user._id) });
});

export const googleAuth = asyncHandler(async (req, res) => {
  if (!env.GOOGLE_CLIENT_ID) throw new ApiError(503, "Google sign-in is not configured");

  let info;
  try {
    const response = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(req.body.idToken)}`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (!response.ok) throw new Error("rejected");
    info = await response.json();
  } catch {
    throw new ApiError(401, "Google sign-in failed. Please try again.");
  }
  if (info.aud !== env.GOOGLE_CLIENT_ID) throw new ApiError(401, "Google sign-in failed. Please try again.");
  if (String(info.email_verified) !== "true" || !info.email) {
    throw new ApiError(401, "Your Google email is not verified");
  }

  const email = String(info.email).toLowerCase();
  let user = await User.findOne({ email });
  let isNew = false;
  if (!user) {
    const username = await uniqueUsername(email.split("@")[0]);
    const name = String(info.name || "").trim();
    user = await User.create({
      username,
      fullName: name.length >= 2 ? name.slice(0, 50) : username,
      email,
      loggedInVia: "google",
      profilePicture:
        info.picture && validator.isURL(info.picture) ? info.picture : pickDefault(DEFAULT_AVATARS, email),
      coverImage: pickDefault(DEFAULT_COVERS, email),
    });
    isNew = true;
  }
  ok(res, isNew ? "Account created" : "Logged in", { token: signToken(user._id), isNew }, isNew ? 201 : 200);
});

export const checkUsername = asyncHandler(async (req, res) => {
  const exists = await User.exists({ username: String(req.params.username).toLowerCase() });
  ok(res, "Checked", { available: !exists });
});

export const checkEmail = asyncHandler(async (req, res) => {
  const exists = await User.exists({ email: String(req.params.email).toLowerCase() });
  ok(res, "Checked", { available: !exists });
});

const loadMe = async (id) => {
  const user = await User.findById(id);
  if (!user) throw new ApiError(401, "Account not found. Please log in again");
  return user;
};

export const getMe = asyncHandler(async (req, res) => {
  ok(res, "Profile fetched", selfView(await loadMe(req.user.id)));
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await loadMe(req.user.id);
  const { fullName, username, bio, location, dob } = req.body;
  if (fullName !== undefined) user.fullName = fullName;
  if (username !== undefined) user.username = username;
  if (bio !== undefined) user.bio = bio;
  if (location !== undefined) user.location = location;
  if (dob !== undefined) user.dob = dob === "" || dob === null ? undefined : dob;
  await user.save();
  ok(res, "Profile updated", selfView(user));
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select("+password");
  if (!user) throw new ApiError(401, "Account not found. Please log in again");
  if (user.loggedInVia === "google" || !user.password) {
    throw new ApiError(400, "Google accounts don't have a password to change");
  }
  const { currentPassword, newPassword } = req.body;
  if (!(await bcrypt.compare(currentPassword, user.password))) {
    throw new ApiError(400, "Current password is incorrect", "", [
      { field: "currentPassword", message: "Current password is incorrect" },
    ]);
  }
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  ok(res, "Password updated", null);
});

const imageUpdater = (field, label) =>
  asyncHandler(async (req, res) => {
    const url = req.file?.path || req.file?.secure_url;
    if (!url) throw new ApiError(400, "Please choose an image");
    const user = await loadMe(req.user.id);
    user[field] = url;
    await user.save();
    ok(res, `${label} updated`, selfView(user));
  });

export const updateAvatar = imageUpdater("profilePicture", "Profile picture");
export const updateCover = imageUpdater("coverImage", "Cover image");

export const searchUsers = asyncHandler(async (req, res) => {
  const q = String(req.query.q || "").trim().slice(0, 50);
  if (!q) return ok(res, "No query", []);
  const rx = new RegExp(escapeRegex(q), "i");
  const filter = { $or: [{ username: rx }, { fullName: rx }] };
  if (req.user) filter._id = { $ne: toObjectId(req.user.id) };
  const users = await User.find(filter).select(`${CARD_USER_FIELDS} friends`).sort({ username: 1 }).limit(20).lean();

  // Attach the viewer's relationship so the UI shows Follow / Requested / Accept / Friends correctly.
  let requests = [];
  if (req.user) {
    const viewer = toObjectId(req.user.id);
    const ids = users.map((u) => u._id);
    requests = await FriendRequest.find({
      $or: [{ sender: viewer, receiver: { $in: ids } }, { receiver: viewer, sender: { $in: ids } }],
    }).select("sender receiver").lean();
  }
  const result = users.map(({ friends, ...u }) => {
    let relationship = "none";
    let requestId = null;
    if (req.user) {
      if ((friends || []).some((f) => sameId(f, req.user.id))) relationship = "friends";
      else {
        const r = requests.find((x) => sameId(x.sender, u._id) || sameId(x.receiver, u._id));
        if (r) { relationship = sameId(r.sender, req.user.id) ? "sent" : "received"; requestId = r._id; }
      }
    }
    return { ...u, relationship, requestId };
  });
  ok(res, "Users found", result);
});

export const getSuggestions = asyncHandler(async (req, res) => {
  const me = toObjectId(req.user.id);
  const [meDoc, requests] = await Promise.all([
    User.findById(me).select("friends").lean(),
    FriendRequest.find({ $or: [{ sender: me }, { receiver: me }] }).select("sender receiver").lean(),
  ]);
  const exclude = [me, ...(meDoc?.friends || [])];
  requests.forEach((r) => exclude.push(r.sender, r.receiver));
  const users = await User.aggregate([
    { $match: { _id: { $nin: exclude } } },
    { $sample: { size: 10 } },
    { $project: { username: 1, fullName: 1, profilePicture: 1, bio: 1 } },
  ]);
  ok(res, "Suggestions fetched", users);
});

export const getByUsername = asyncHandler(async (req, res) => {
  const user = await User.findOne({ username: String(req.params.username).toLowerCase() }).lean();
  if (!user) throw new ApiError(404, "User not found");

  const viewerId = req.user?.id;
  const postsCount = await Post.countDocuments({ user: user._id });

  let relationship = "none";
  let requestId = null;
  if (viewerId) {
    if (sameId(viewerId, user._id)) relationship = "self";
    else if ((user.friends || []).some((f) => sameId(f, viewerId))) relationship = "friends";
    else {
      const request = await FriendRequest.findOne({
        $or: [
          { sender: viewerId, receiver: user._id },
          { sender: user._id, receiver: viewerId },
        ],
      }).lean();
      if (request) {
        relationship = sameId(request.sender, viewerId) ? "sent" : "received";
        requestId = request._id;
      }
    }
  }

  ok(res, "Profile fetched", {
    _id: user._id,
    username: user.username,
    fullName: user.fullName,
    bio: user.bio || "",
    location: user.location || "",
    profilePicture: user.profilePicture,
    coverImage: user.coverImage,
    createdAt: user.createdAt,
    friendsCount: user.friends?.length || 0,
    postsCount,
    relationship,
    requestId,
  });
});
