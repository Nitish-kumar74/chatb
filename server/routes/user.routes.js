import express from "express";
import {
  getUsers,
  getUserById,
  updateProfile,
  changePassword,
  toggleBlockUser,
  deleteAccount,
} from "../controllers/user.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getUsers);
router.get("/:id", getUserById);
router.put("/profile", upload.single("avatar"), updateProfile);
router.put("/change-password", changePassword);
router.put("/block/:id", toggleBlockUser);
router.delete("/account", deleteAccount);

export default router;
