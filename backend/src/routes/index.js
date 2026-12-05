import { Router } from "express";
import commentRoutes from "./comment.routes.js";
import friendsRoutes from "./friends.routes.js";
import metaRoutes from "./meta.routes.js";
import notificationRoutes from "./notification.routes.js";
import postRoutes from "./post.routes.js";
import storyRoutes from "./story.routes.js";
import userRoutes from "./user.routes.js";

const router = Router();

router.use("/", metaRoutes);
router.use("/user", userRoutes);
router.use("/friends", friendsRoutes);
router.use("/posts", postRoutes);
router.use("/comments", commentRoutes);
router.use("/stories", storyRoutes);
router.use("/notifications", notificationRoutes);

export default router;
