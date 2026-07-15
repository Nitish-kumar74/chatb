import express from "express";
import {
  getConversations,
  getMessages,
  sendMessage,
  editMessage,
  deleteMessage,
  reactToMessage,
} from "../controllers/message.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";

const router = express.Router();

router.use(protect);

router.get("/conversations", getConversations);
router.get("/:userId", getMessages);
router.post("/:userId", upload.single("image"), sendMessage);
router.put("/:id", editMessage);
router.delete("/:id", deleteMessage);
router.put("/:id/react", reactToMessage);

export default router;
