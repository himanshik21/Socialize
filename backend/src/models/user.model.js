import mongoose, { Schema } from "mongoose";
import validator from "validator";
import { DEFAULT_AVATARS, DEFAULT_COVERS, LIMITS, USERNAME_REGEX } from "../constants.js";

const MIN_AGE = 13;

const isOldEnough = (value) => {
  if (!value) return true;
  const birth = new Date(value);
  const cutoff = new Date();
  cutoff.setFullYear(cutoff.getFullYear() - MIN_AGE);
  return birth <= cutoff;
};

const UserSchema = new Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      lowercase: true,
      trim: true,
      minlength: [LIMITS.username.min, `Username must be at least ${LIMITS.username.min} characters`],
      maxlength: [LIMITS.username.max, `Username cannot exceed ${LIMITS.username.max} characters`],
      match: [USERNAME_REGEX, "Username can only use letters, numbers, dots and underscores"],
    },
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [LIMITS.fullName.min, `Name must be at least ${LIMITS.fullName.min} characters`],
      maxlength: [LIMITS.fullName.max, `Name cannot exceed ${LIMITS.fullName.max} characters`],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      validate: { validator: validator.isEmail, message: "Please provide a valid email address" },
    },
    password: {
      type: String,
      select: false,
      required: [
        function () {
          return this.loggedInVia === "email";
        },
        "Password is required",
      ],
      minlength: [LIMITS.password.min, `Password must be at least ${LIMITS.password.min} characters`],
    },
    loggedInVia: { type: String, enum: ["email", "google"], default: "email" },
    profilePicture: { type: String, default: DEFAULT_AVATARS[0] },
    coverImage: { type: String, default: DEFAULT_COVERS[0] },
    bio: { type: String, trim: true, maxlength: [LIMITS.bio, `Bio cannot exceed ${LIMITS.bio} characters`], default: "" },
    location: { type: String, trim: true, maxlength: [LIMITS.location, `Location cannot exceed ${LIMITS.location} characters`] },
    dob: {
      type: Date,
      validate: { validator: isOldEnough, message: `You must be at least ${MIN_AGE} years old` },
    },
    friends: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

UserSchema.index({ fullName: 1 });

export const User = mongoose.model("User", UserSchema);
