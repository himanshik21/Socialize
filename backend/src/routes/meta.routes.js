import { Router } from "express";
import * as c from "../controllers/meta.controllers.js";

const router = Router();
router.get("/config", c.getConfig);
router.get("/pages/:slug", c.getPage);
router.get("/public/highlights", c.getHighlights);

export default router;
