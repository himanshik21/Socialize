import { Router } from "express";
import * as c from "../controllers/notification.controllers.js";
import { requireAuth } from "../middleware/auth.js";
import { idParam, validate } from "../middleware/validate.js";

const router = Router();
router.use(requireAuth);

router.get("/", c.listNotifications);
router.get("/unread-count", c.unreadCount);
router.patch("/read-all", c.markAllRead);
router.patch("/:id/read", validate([idParam()]), c.markRead);
router.delete("/:id", validate([idParam()]), c.removeNotification);

export default router;
