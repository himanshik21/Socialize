import { Router } from "express";
import { body, param, query } from "express-validator";
import upload from "../config/multer.js";
import { LIMITS, USERNAME_REGEX } from "../constants.js";
import * as c from "../controllers/user.controllers.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import { authLimiter } from "../middleware/rateLimit.js";
import { validate } from "../middleware/validate.js";

const router = Router();

const username = (chain = body("username")) =>
  chain
    .trim()
    .toLowerCase()
    .isLength(LIMITS.username)
    .withMessage(`Username must be ${LIMITS.username.min}-${LIMITS.username.max} characters`)
    .matches(USERNAME_REGEX)
    .withMessage("Username can only use letters, numbers, dots and underscores");

const fullName = (chain = body("fullName")) =>
  chain.trim().isLength(LIMITS.fullName).withMessage(`Name must be ${LIMITS.fullName.min}-${LIMITS.fullName.max} characters`);

router.post(
  "/register",
  authLimiter,
  validate([
    username(),
    fullName(),
    body("email").trim().toLowerCase().isEmail().withMessage("Enter a valid email"),
    body("password").isString().isLength(LIMITS.password).withMessage(`Password must be at least ${LIMITS.password.min} characters`),
  ]),
  c.register
);

router.post(
  "/login",
  authLimiter,
  validate([
    body("email").trim().toLowerCase().isEmail().withMessage("Enter a valid email"),
    body("password").isString().notEmpty().withMessage("Password is required"),
  ]),
  c.login
);

router.post(
  "/google",
  authLimiter,
  validate([body("idToken").isString().notEmpty().withMessage("Google token is required")]),
  c.googleAuth
);

router.get("/check-username/:username", validate([param("username").trim().notEmpty()]), c.checkUsername);
router.get("/check-email/:email", validate([param("email").trim().notEmpty()]), c.checkEmail);

router.get("/search", optionalAuth, validate([query("q").optional().isString()]), c.searchUsers);
router.get("/suggestions", requireAuth, c.getSuggestions);

router.get("/me", requireAuth, c.getMe);
router.put(
  "/me",
  requireAuth,
  validate([
    username(body("username").optional()),
    fullName(body("fullName").optional()),
    body("bio").optional().isString().trim().isLength({ max: LIMITS.bio }).withMessage(`Bio cannot exceed ${LIMITS.bio} characters`),
    body("location").optional().isString().trim().isLength({ max: LIMITS.location }).withMessage(`Location cannot exceed ${LIMITS.location} characters`),
    body("dob")
      .optional({ values: "falsy" })
      .isISO8601()
      .withMessage("Enter a valid date of birth")
      .bail()
      .custom((value) => {
        const cutoff = new Date();
        cutoff.setFullYear(cutoff.getFullYear() - 13);
        if (new Date(value) > cutoff) throw new Error("You must be at least 13 years old");
        return true;
      }),
  ]),
  c.updateMe
);
router.put(
  "/me/password",
  requireAuth,
  validate([
    body("currentPassword").isString().notEmpty().withMessage("Current password is required"),
    body("newPassword").isString().isLength(LIMITS.password).withMessage(`New password must be at least ${LIMITS.password.min} characters`),
  ]),
  c.changePassword
);
router.put("/me/avatar", requireAuth, upload.single("image"), c.updateAvatar);
router.put("/me/cover", requireAuth, upload.single("image"), c.updateCover);

router.get("/:username", optionalAuth, c.getByUsername);

export default router;
