import { Router } from "express";
import { body, query } from "express-validator";
import { LIMITS } from "../constants.js";
import * as c from "../controllers/comment.controllers.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import { idParam, validate } from "../middleware/validate.js";

const router = Router();

const text = () =>
  body("content")
    .isString()
    .withMessage("Comment can't be empty")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Comment can't be empty")
    .isLength({ max: LIMITS.comment })
    .withMessage(`Comment cannot exceed ${LIMITS.comment} characters`);

router.get("/", optionalAuth, validate([query("post").isMongoId().withMessage("Invalid post")]), c.listComments);
router.post(
  "/",
  requireAuth,
  validate([body("post").isMongoId().withMessage("Invalid post"), text()]),
  c.createComment
);
router.put("/:id", requireAuth, validate([idParam(), text()]), c.editComment);
router.delete("/:id", requireAuth, validate([idParam()]), c.deleteComment);
router.post("/:id/like", requireAuth, validate([idParam()]), c.toggleLikeComment);

export default router;
