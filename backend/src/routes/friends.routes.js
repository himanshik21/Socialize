import { Router } from "express";
import { body } from "express-validator";
import * as c from "../controllers/friends.controllers.js";
import { requireAuth } from "../middleware/auth.js";
import { idParam, validate } from "../middleware/validate.js";

const router = Router();
router.use(requireAuth);

router.post(
  "/requests",
  validate([body("receiverId").isMongoId().withMessage("Invalid user")]),
  c.sendRequest
);
router.get("/requests/received", c.getReceived);
router.get("/requests/sent", c.getSent);
router.post("/requests/:id/accept", validate([idParam()]), c.acceptRequest);
router.delete("/requests/:id", validate([idParam()]), c.removeRequest);
router.get("/", c.getFriends);
router.delete("/:userId", validate([idParam("userId")]), c.unfriend);

export default router;
