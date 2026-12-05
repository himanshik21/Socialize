import { Router } from "express";
import { body, query } from "express-validator";
import upload from "../config/multer.js";
import { LIMITS, VIBES } from "../constants.js";
import * as c from "../controllers/post.controllers.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import { idParam, validate } from "../middleware/validate.js";

const router = Router();

const content = (chain) =>
  chain.isString().trim().isLength({ max: LIMITS.post }).withMessage(`Post cannot exceed ${LIMITS.post} characters`);
const feeling = (chain) =>
  chain.optional().isString().trim().isLength({ max: LIMITS.feeling }).withMessage(`Feeling cannot exceed ${LIMITS.feeling} characters`);

router.get(
  "/",
  optionalAuth,
  validate([
    query("user").optional().isMongoId().withMessage("Invalid user"),
    query("sort").optional().isIn(["new", "top"]).withMessage("sort must be new or top"),
    query("scope").optional().isIn(["all", "friends"]).withMessage("scope must be all or friends"),
  ]),
  c.getPosts
);
router.get("/saved", requireAuth, c.getSaved);
router.get("/trending/tags", c.getTrendingTags);

router.post(
  "/",
  requireAuth,
  upload.single("image"),
  validate([
    content(body("content").optional()),
    feeling(body("feeling")),
    body("vibe").optional().isIn(VIBES).withMessage("Invalid vibe"),
  ]),
  c.createPost
);

router.get("/:id", optionalAuth, validate([idParam()]), c.getPost);
router.put(
  "/:id",
  requireAuth,
  validate([idParam(), content(body("content").optional()), feeling(body("feeling"))]),
  c.editPost
);
router.delete("/:id", requireAuth, validate([idParam()]), c.deletePost);
router.post("/:id/like", requireAuth, validate([idParam()]), c.toggleLike);
router.get("/:id/likers", validate([idParam()]), c.getLikers);
router.post(
  "/:id/poll/vote",
  requireAuth,
  validate([idParam(), body("optionId").isMongoId().withMessage("Invalid poll option")]),
  c.votePoll
);
router.post("/:id/save", requireAuth, validate([idParam()]), c.toggleSave);

export default router;
