import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import authenticate from "../middleware/authenticate.js";
import * as authController from "../controllers/authController.js";

const uploadDir = path.join(process.cwd(), "src", "uploads", "avatars");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `avatar_${Date.now()}_${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
});

const router = Router();

import authorize from "../middleware/authorize.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

// PUT /api/users/profile
router.put("/profile", authenticate, authController.updateProfile);

// PUT /api/users/profile-picture
router.put(
  "/profile-picture",
  authenticate,
  upload.single("file"),
  authController.uploadProfilePicture
);

// GET /api/users/all [ADMIN]
router.get(
  "/all",
  authenticate,
  authorize("ADMIN"),
  asyncHandler(async (_req, res) => {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ success: true, data: users });
  })
);

// PUT /api/users/:id/role [ADMIN]
router.put(
  "/:id/role",
  authenticate,
  authorize("ADMIN"),
  asyncHandler(async (req, res) => {
    const { role, canContribute } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) throw new ApiError(404, "User not found");
    if (role) user.role = role;
    if (typeof canContribute === "boolean") user.canContribute = canContribute;
    await user.save();
    res.json({ success: true, data: user, message: "User privileges updated successfully." });
  })
);

// DELETE /api/users/:id [ADMIN]
router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  asyncHandler(async (req, res) => {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) throw new ApiError(404, "User not found");
    res.json({ success: true, message: "User deleted successfully." });
  })
);

export default router;
