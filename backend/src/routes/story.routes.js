import { Router } from "express";
import { body } from "express-validator";
import upload from "../config/multer.js";
import { LIMITS, VIBES } from "../constants.js";
import * as c from "../controllers/story.controllers.js";
import { requireAuth } from "../middleware/auth.js";
import { idParam, validate } from "../middleware/validate.js";

const router = Router();
router.use(requireAuth);

router.get("/", c.getStories);
router.post(
  "/",
  upload.single("image"),
  validate([
    body("content").optional().isString().trim().isLength({ max: LIMITS.story }).withMessage(`Story text cannot exceed ${LIMITS.story} characters`),
    body("vibe").optional().isIn(VIBES).withMessage("Invalid vibe"),
  ]),
  c.createStory
);
router.delete("/:id", validate([idParam()]), c.deleteStory);

export default router;
